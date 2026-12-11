import {
  type Cents,
  decimalFromNumber,
  decimalToCents,
  decimalToString,
} from "@/lib/money"

import { REASON_CODES, RISK_PROFILES } from "./constants"
import type { EngineRecommendation } from "./providers/engine-schemas"
import type {
  MixRow,
  NewsEvidence,
  NotModelled,
  Proposal,
  ProposedTrade,
  ReasonCode,
  RiskProfile,
  RiskSnapshot,
} from "./types"

export type ProposalOutcome =
  | { status: "ok"; proposal: Proposal }
  /** Nothing in the scope has enough price history to model. */
  | { status: "insufficient_data"; coverage: Proposal["coverage"] }

export const CASH_LABEL = "Cash"

/** At most this many headlines per trade, newest first as the engine sends them. */
const MAX_NEWS = 3

/**
 * The engine's answer as the app's `Proposal`: money in cents, shares as
 * exact decimal text, weights as fractions and reason codes the app knows.
 * `leftOut` and `accountsLeftOut` come from building the request.
 */
export function toProposal(
  out: EngineRecommendation,
  context: { leftOut: NotModelled[]; accountsLeftOut: number },
): ProposalOutcome {
  const coverage = coverageOf(out, context)
  const { current, after_trades: after } = out
  if (out.status !== "ok" || !current || !after) {
    return { status: "insufficient_data", coverage }
  }

  const assets = new Map(out.assets.map((asset) => [asset.ticker, asset]))
  const trades = out.trades.map((trade): ProposedTrade => {
    const asset = assets.get(trade.ticker)
    return {
      ticker: trade.ticker,
      action: trade.action,
      shares: decimalToString(decimalFromNumber(trade.shares)),
      amountCents: dollarsToCents(trade.amount_usd),
      price: decimalToString(decimalFromNumber(trade.price)),
      reasons: knownReasons(asset?.reason_codes),
      weights: {
        current: asset?.current_weight ?? 0,
        target: asset?.user_target_weight ?? null,
        after: asset?.weight_after_trades ?? asset?.current_weight ?? 0,
      },
      news: (asset?.news_evidence ?? []).slice(0, MAX_NEWS).map(toNews),
    }
  })
  const traded = new Set(trades.map((trade) => trade.ticker))

  return {
    status: "ok",
    proposal: {
      asOf: out.as_of ?? null,
      valueCents: dollarsToCents(out.portfolio_value_usd ?? 0),
      mode: out.allocation_mode === "user_targets" ? "targets" : "model",
      riskProfile: toRiskProfile(out.risk_profile),
      trades,
      movedCents: trades.reduce((sum, trade) => sum + trade.amountCents, 0),
      holds: out.assets
        .filter((asset) => !traded.has(asset.ticker))
        .map((asset) => ({
          ticker: asset.ticker,
          reasons: knownReasons(asset.reason_codes),
        })),
      before: toSnapshot(current),
      after: toSnapshot(after),
      riskSources: out.assets
        .map((asset) => ({
          ticker: asset.ticker,
          money: risky(asset.current_weight, current.cash_weight),
          risk: Math.max(0, current.risk_contribution[asset.ticker] ?? 0),
        }))
        .filter((source) => source.money > 0 || source.risk > 0)
        .sort((a, b) => b.risk - a.risk || b.money - a.money),
      mix: mixOf(out),
      resolvedTargets: Object.entries(out.targets_resolved?.names ?? {})
        .filter(([name, ticker]) => name.toUpperCase() !== ticker)
        .map(([name, ticker]) => ({ name, ticker })),
      coverage,
      notes: out.model_notes,
    },
  }
}

/**
 * Exact cents from the engine's dollars: through the decimal text, so
 * 0.1 + 0.2 style float noise never reaches the integer.
 */
function dollarsToCents(dollars: number): Cents {
  return decimalToCents(decimalFromNumber(dollars))
}

/** Share of the invested money (cash left out), so it compares with risk. */
function risky(weight: number, cashWeight: number): number {
  const invested = 1 - cashWeight
  return invested > 0 ? Math.max(0, weight) / invested : 0
}

function toSnapshot(
  snapshot: NonNullable<EngineRecommendation["current"]>,
): RiskSnapshot {
  return {
    yearlySwing: snapshot.volatility_annual,
    spread: snapshot.effective_number_of_positions,
    cash: snapshot.cash_weight,
  }
}

function mixOf(out: EngineRecommendation): MixRow[] {
  const rows: MixRow[] = out.assets
    .map((asset) => ({
      label: asset.ticker,
      before: Math.max(0, asset.current_weight),
      after: Math.max(0, asset.weight_after_trades ?? asset.current_weight),
    }))
    .filter((row) => row.before > 0 || row.after > 0)
    .sort((a, b) => b.after - a.after || b.before - a.before)
  rows.push({
    label: CASH_LABEL,
    before: Math.max(0, out.current?.cash_weight ?? 0),
    after: Math.max(0, out.after_trades?.cash_weight ?? 0),
  })
  return rows
}

function coverageOf(
  out: EngineRecommendation,
  context: { leftOut: NotModelled[]; accountsLeftOut: number },
): Proposal["coverage"] {
  const notModelled: NotModelled[] = [...context.leftOut]
  for (const ticker of out.coverage?.unpriced ?? []) {
    notModelled.push({ ticker, reason: "no_prices" })
  }
  for (const ticker of out.coverage?.frozen ?? []) {
    notModelled.push({ ticker, reason: "short_history" })
  }
  return {
    notModelled,
    fetching: out.coverage?.fetching ?? [],
    accountsLeftOut: context.accountsLeftOut,
  }
}

const KNOWN_REASONS = new Set<string>(REASON_CODES)

/** Codes the app has words for; a new engine code is skipped, not shown raw. */
function knownReasons(codes: string[] | undefined): ReasonCode[] {
  return (codes ?? []).filter((code): code is ReasonCode =>
    KNOWN_REASONS.has(code),
  )
}

function toRiskProfile(value: string | null | undefined): RiskProfile {
  return RISK_PROFILES.find((profile) => profile === value) ?? "moderate"
}

function toNews(item: {
  headline: string
  source?: string | null
  published_at?: string | null
  url?: string | null
}): NewsEvidence {
  return {
    headline: item.headline,
    source: item.source ?? null,
    publishedAt: item.published_at ?? null,
    url: safeUrl(item.url),
  }
}

/** Only http(s): a `javascript:` link from a news feed must never render. */
function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : null
  } catch {
    return null
  }
}
