import type { ApiError } from "./feedback"
import { toProposal } from "./proposal"
import type { EngineCheckup, EngineInsight } from "./providers/engine-schemas"
import type {
  NotModelled,
  Proposal,
  ProposalCoverage,
  ProposedTrade,
} from "./types"

/*
 * The home's check-up: how the portfolio compares with the plan, in a few
 * insights, and the one thing to do next. Computed live from the engine and
 * never stored (docs/snaptrade-rules.md, rule 2). Plain data, safe to hand
 * to the client.
 */

export type CheckupLevel = "on_track" | "worth_a_look" | "needs_attention"

export type InsightSeverity = "attention" | "info" | "ok"

/** Fractions throughout (0.25 = 25%). Compared with the plan: the portfolio after the moves. */
export type CheckupInsight =
  | {
      code: "risk_above_plan" | "risk_below_plan" | "risk_on_plan"
      severity: InsightSeverity
      /** Typical yearly swing now and in the plan. */
      now: number
      plan: number
    }
  | {
      code: "concentrated"
      severity: InsightSeverity
      ticker: string
      /** Share of the money, and of the risk. */
      weight: number
      riskShare: number
      /** The most the plan (or the default rule) puts in one holding. */
      cap: number
      capIsYours: boolean
    }
  | {
      code: "few_holdings"
      severity: InsightSeverity
      /** How many equal holdings the risk behaves like, now and in the plan. */
      now: number
      plan: number
    }
  | {
      code: "high_cash"
      severity: InsightSeverity
      now: number
      plan: number
    }
  | { code: "on_plan"; severity: InsightSeverity }

export type InsightCode = CheckupInsight["code"]

export type Checkup = {
  level: CheckupLevel
  /** Most important first, as the engine orders them. */
  insights: CheckupInsight[]
  proposal: Proposal
}

export type CheckupOutcome =
  | { status: "ok"; checkup: Checkup }
  /** Nothing in the portfolio has enough price history to check yet. */
  | { status: "insufficient_data"; coverage: ProposalCoverage }

/** The home's check-up, as the browser gets it. */
export type CheckupState =
  /** The engine isn't set up on this server. */
  | { status: "off" }
  /** Runs when the user taps (AUTO_CHECKUP off). */
  | { status: "waiting" }
  | { status: "done"; outcome: CheckupOutcome }
  | { status: "error"; error: ApiError }

/** Where the user is, for the home's path and check-up. */
export type HomeCheckupView =
  /** No brokerage on this server: the portfolio section says so. */
  | { status: "unavailable" }
  | { status: "not_connected"; planSaved: boolean }
  | { status: "connected"; planSaved: boolean; checkup: CheckupState }

/** The one thing the home asks the user to do now. */
export type NextStep =
  /** The plan was never saved: the check-up used the defaults. */
  | { kind: "set_plan" }
  /** Prices are downloading for these tickers: check again in a few minutes. */
  | { kind: "wait_prices"; tickers: string[] }
  /** Nothing could be checked yet, and nothing is downloading. */
  | { kind: "no_data" }
  /** The biggest move, and how many there are in all. */
  | { kind: "trade"; trade: ProposedTrade; count: number }
  | { kind: "on_plan" }

/** The engine's check-up as the app's: insights in our own shape, money in cents. */
export function toCheckup(
  out: EngineCheckup,
  context: { leftOut: NotModelled[]; accountsLeftOut: number },
): CheckupOutcome {
  const outcome = toProposal(out.recommendation, context)
  if (outcome.status !== "ok") return outcome
  if (out.status !== "ok" || !out.level) {
    return {
      status: "insufficient_data",
      coverage: outcome.proposal.coverage,
    }
  }
  return {
    status: "ok",
    checkup: {
      level: out.level,
      insights: out.insights.map(toInsight),
      proposal: outcome.proposal,
    },
  }
}

function toInsight(insight: EngineInsight): CheckupInsight {
  const { severity } = insight
  switch (insight.code) {
    case "risk_above_plan":
    case "risk_below_plan":
    case "risk_on_plan":
      return {
        code: insight.code,
        severity,
        now: insight.params.current_vol,
        plan: insight.params.plan_vol,
      }
    case "concentrated":
      return {
        code: insight.code,
        severity,
        ticker: insight.params.ticker,
        weight: insight.params.weight,
        riskShare: insight.params.risk_share,
        cap: insight.params.cap,
        capIsYours: insight.params.cap_is_yours,
      }
    case "few_holdings":
      return {
        code: insight.code,
        severity,
        now: insight.params.effective_n,
        plan: insight.params.plan_effective_n,
      }
    case "high_cash":
      return {
        code: insight.code,
        severity,
        now: insight.params.cash_weight,
        plan: insight.params.plan_cash_weight,
      }
    case "on_plan":
      return { code: insight.code, severity }
  }
}

/**
 * What to do first, in this order: save a plan (until then the check-up
 * follows the defaults), the biggest move when we already have one, wait for
 * prices still downloading only when they block a usable proposal, or
 * nothing at all. Tickers still fetching while a proposal exists are a
 * coverage notice on the moves sheet, not a hard stop (e.g. FXAIX / SPAXX
 * can sit in `fetching` + `no_prices` forever on the free data plan).
 */
export function nextStepFor(
  outcome: CheckupOutcome,
  planSaved: boolean,
): NextStep {
  if (!planSaved) return { kind: "set_plan" }

  if (outcome.status === "ok") {
    const { trades, coverage } = outcome.checkup.proposal
    const biggest = trades.reduce<ProposedTrade | undefined>(
      (best, trade) =>
        !best || trade.amountCents > best.amountCents ? trade : best,
      undefined,
    )
    if (biggest) {
      return { kind: "trade", trade: biggest, count: trades.length }
    }
    // No moves yet, but prices still downloading: waiting may unlock some.
    if (coverage.fetching.length > 0) {
      return { kind: "wait_prices", tickers: coverage.fetching }
    }
    return { kind: "on_plan" }
  }

  if (outcome.coverage.fetching.length > 0) {
    return { kind: "wait_prices", tickers: outcome.coverage.fetching }
  }
  return { kind: "no_data" }
}
