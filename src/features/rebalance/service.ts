import type { Portfolio } from "@/features/brokerage"
import type { AiTokenUsage } from "@/lib/rate-limit/token-usage"

import { ALL_ACCOUNTS } from "./constants"
import { buildEngineInput } from "./engine-input"
import { PortfolioReadError } from "./errors"
import { toProposal, type ProposalOutcome } from "./proposal"
import type {
  ChatBlock,
  EngineAiMeta,
  EngineRecommendation,
} from "./providers/engine-schemas"
import type {
  ChatTurn,
  EngineInput,
  ExplainStyle,
  PortfolioEngine,
} from "./providers/types"
import type { PlanFields, PlanRepository } from "./repository/types"
import type {
  InvestmentPlan,
  NotModelled,
  Proposal,
  ProposalScope,
} from "./types"

/** The live portfolio, as the brokerage feature reads it. Never stored. */
export type PortfolioRead =
  | { status: "unavailable" }
  | { status: "not_connected" }
  | { status: "ok"; portfolio: Portfolio }

export type RebalanceDeps = {
  readPortfolio: (userId: string) => Promise<PortfolioRead>
  plans: PlanRepository
  engine: PortfolioEngine
}

/** The plan Rocca follows until the user saves their own. */
export const DEFAULT_PLAN: InvestmentPlan = {
  riskProfile: "moderate",
  mode: "model",
  targets: [],
  untargetedHoldings: "sell",
  maxWeight: null,
  locked: [],
  updatedAt: null,
}

export async function planFor(
  userId: string,
  deps: Pick<RebalanceDeps, "plans">,
): Promise<InvestmentPlan> {
  return (await deps.plans.find(userId)) ?? DEFAULT_PLAN
}

export async function savePlan(
  userId: string,
  plan: PlanFields,
  deps: Pick<RebalanceDeps, "plans">,
): Promise<InvestmentPlan> {
  return deps.plans.save(userId, plan)
}

/** Why there's nothing to send the engine. */
export type InputProblem =
  | { status: "brokerage_unavailable" }
  | { status: "not_connected" }
  | { status: "account_not_found" }
  | { status: "holdings_unavailable" }

type Prepared = {
  status: "ready"
  input: EngineInput
  context: { leftOut: NotModelled[]; accountsLeftOut: number }
}

/**
 * Reads the portfolio live and the plan, and builds the engine request for
 * `scope`. An account id outside the user's own portfolio is "not found":
 * the portfolio comes from their own brokerage login, so no one else's
 * account can be named here.
 */
async function prepare(
  userId: string,
  scope: ProposalScope,
  deps: RebalanceDeps,
): Promise<InputProblem | Prepared> {
  const [read, plan] = await Promise.all([
    deps.readPortfolio(userId).catch((error: unknown) => {
      throw new PortfolioReadError(error)
    }),
    planFor(userId, deps),
  ])
  if (read.status === "unavailable") return { status: "brokerage_unavailable" }
  if (read.status === "not_connected") return { status: "not_connected" }

  const built = buildEngineInput(read.portfolio, scope, plan)
  if (built.status !== "ok") return built
  return {
    status: "ready",
    input: built.input,
    context: { leftOut: built.leftOut, accountsLeftOut: built.accountsLeftOut },
  }
}

export type ProposeResult = InputProblem | ProposalOutcome

/** Proposed trades for `scope`. No AI. Engine failures are thrown (`EngineError`). */
export async function proposeFor(
  userId: string,
  scope: ProposalScope,
  deps: RebalanceDeps,
): Promise<ProposeResult> {
  const prepared = await prepare(userId, scope, deps)
  if (prepared.status !== "ready") return prepared
  const out = await deps.engine.propose(prepared.input)
  return toProposal(out, prepared.context)
}

/** What the app shows about an AI answer: never the provider's raw details. */
export type AiTiming = {
  tier: EngineAiMeta["tier"]
  waitedSeconds: number
  elapsedSeconds: number
}

/**
 * A result as the browser gets it: `usage` (the answer's tokens, for the
 * per-user log) stays on the server.
 */
export type WithoutUsage<T> = T extends unknown ? Omit<T, "usage"> : never

export type ExplainResult =
  | InputProblem
  /** The AI still wrote (what's missing), so the answer used tokens. */
  | { status: "insufficient_data"; usage: AiTokenUsage | null }
  /** `text` is null when the engine's checks flagged it: show nothing. */
  | {
      status: "ok"
      text: string | null
      ai: AiTiming
      usage: AiTokenUsage | null
    }

/**
 * "Rocca's take": an AI summary of a fresh proposal for `scope`. The text is
 * only returned when the engine's checks pass: every traded ticker named, no
 * promise-like phrase, the disclaimer present.
 */
export async function explainFor(
  userId: string,
  scope: ProposalScope,
  style: ExplainStyle,
  deps: RebalanceDeps,
): Promise<ExplainResult> {
  const prepared = await prepare(userId, scope, deps)
  if (prepared.status !== "ready") return prepared
  const { recommendation, explanation } = await deps.engine.explain(
    prepared.input,
    style,
  )
  const usage = usageOf(explanation.ai)
  if (recommendation.status !== "ok") {
    return { status: "insufficient_data", usage }
  }

  const { checks } = explanation
  const passes =
    checks.missing_traded_tickers.length === 0 &&
    checks.forbidden_phrases.length === 0 &&
    checks.has_disclaimer
  return {
    status: "ok",
    text: passes ? explanation.text.trim() : null,
    ai: timingOf(explanation.ai),
    usage,
  }
}

export type AnswerResult =
  | InputProblem
  | {
      status: "ok"
      /** Null when the engine's checks flagged it: show the safe fallback. */
      answer: string | null
      /** Charts to show under the answer, drawn from the proposal's numbers. */
      show: ChatBlock[]
      /** Null when nothing in the portfolio could be modelled. */
      proposal: Proposal | null
      ai: AiTiming
      usage: AiTokenUsage | null
    }

/**
 * An AI answer about the user's whole portfolio (the "all" scope). The
 * engine computes the proposal and the model only words it; the charts come
 * from the engine's numbers, never from the model.
 */
export async function answerFor(
  userId: string,
  messages: ChatTurn[],
  style: ExplainStyle,
  deps: RebalanceDeps,
): Promise<AnswerResult> {
  const prepared = await prepare(userId, ALL_ACCOUNTS, deps)
  if (prepared.status !== "ready") return prepared

  const reply = await deps.engine.chat(prepared.input, messages, {
    style,
    portfolioLabel: "All accounts",
  })
  const outcome = toProposal(reply.recommendation, prepared.context)
  const proposal = outcome.status === "ok" ? outcome.proposal : null
  return {
    status: "ok",
    answer:
      reply.checks.forbidden_phrases.length === 0 ? reply.answer.trim() : null,
    show: proposal ? showable(reply.show, reply.recommendation) : [],
    proposal,
    ai: timingOf(reply.ai),
    usage: usageOf(reply.ai),
  }
}

/** Drops a chart that would be empty (trades with no trades). */
function showable(
  show: ChatBlock[],
  recommendation: EngineRecommendation,
): ChatBlock[] {
  return [...new Set(show)].filter(
    (block) => block !== "trades" || recommendation.trades.length > 0,
  )
}

function timingOf(ai: EngineAiMeta): AiTiming {
  return {
    tier: ai.tier,
    waitedSeconds: Math.round(ai.waited_seconds),
    elapsedSeconds: Math.round(ai.elapsed_seconds),
  }
}

/** The answer's tokens, or null when the provider didn't report any. */
function usageOf(ai: EngineAiMeta): AiTokenUsage | null {
  const input = ai.input_tokens ?? null
  const output = ai.output_tokens ?? null
  if (input === null && output === null) return null
  return {
    provider: ai.provider,
    model: ai.model,
    inputTokens: input ?? 0,
    outputTokens: output ?? 0,
  }
}
