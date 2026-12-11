import type { Cents } from "@/lib/money"

import type { REASON_CODES, RISK_PROFILES } from "./constants"

/*
 * What Rocca proposes for a portfolio, and the plan it follows. Proposals are
 * computed on demand and never stored (docs/snaptrade-rules.md, rules 2 and 5):
 * they live in the client's state only. Plain data, safe to hand to the client.
 */

export type RiskProfile = (typeof RISK_PROFILES)[number]

/** "model": Rocca picks the mix for the risk profile. "targets": the user's mix. */
export type PlanMode = "model" | "targets"

/** What happens to holdings that aren't in the user's targets. */
export type UntargetedHoldings = "sell" | "keep"

export type PlanTarget = {
  /** A ticker ("NVDA") or a name the engine knows ("S&P 500", "Bonds"). */
  name: string
  /** Share of the portfolio, as a fraction (0.6 = 60%). */
  weight: number
}

/** The user's investment plan. Typed in by the user, so storing it is fine. */
export type InvestmentPlan = {
  riskProfile: RiskProfile
  mode: PlanMode
  targets: PlanTarget[]
  untargetedHoldings: UntargetedHoldings
  /** Cap for any one holding, as a fraction. Null: the engine's default (25%). */
  maxWeight: number | null
  /** Tickers never to trade. */
  locked: string[]
  /** When it was last saved (ISO, UTC). Null: never saved, these are defaults. */
  updatedAt: string | null
}

/** Which accounts a proposal covers: "all", or one account's id. */
export type ProposalScope = string

export type ReasonCode = (typeof REASON_CODES)[number]

export type NewsEvidence = {
  headline: string
  source: string | null
  /** ISO time, when the source gives one. */
  publishedAt: string | null
  /** Only http(s) links; anything else is dropped. */
  url: string | null
}

export type ProposedTrade = {
  ticker: string
  action: "BUY" | "SELL"
  /** Exact decimal text, e.g. "5.784425". */
  shares: string
  amountCents: Cents
  /** The price the engine used, per share, as decimal text. */
  price: string
  reasons: ReasonCode[]
  /** Fractions of the portfolio. `target` is the user's, when they set one. */
  weights: { current: number; target: number | null; after: number }
  news: NewsEvidence[]
}

export type RiskSnapshot = {
  /** Typical yearly swing (annualised volatility), as a fraction. */
  yearlySwing: number
  /** How many equal-sized holdings the risk behaves like. */
  spread: number
  /** Cash as a fraction of the portfolio. */
  cash: number
}

export type RiskSource = {
  ticker: string
  /** Share of the money in the scope, as a fraction. */
  money: number
  /** Share of the portfolio's risk, as a fraction. */
  risk: number
}

export type MixRow = {
  /** A ticker, or "Cash". */
  label: string
  before: number
  after: number
}

export type NotModelledReason =
  | "no_prices"
  | "short_history"
  | "crypto"
  | "option"
  | "bond"
  | "other_currency"
  | "no_quantity"

export type NotModelled = { ticker: string; reason: NotModelledReason }

export type ProposalCoverage = {
  notModelled: NotModelled[]
  /** Tickers the engine started downloading prices for: run it again later. */
  fetching: string[]
  /** Accounts in the scope whose holdings couldn't be read right now. */
  accountsLeftOut: number
}

export type Proposal = {
  /** The last trading day of the prices used (YYYY-MM-DD). */
  asOf: string | null
  valueCents: Cents
  mode: "targets" | "model"
  riskProfile: RiskProfile
  trades: ProposedTrade[]
  /** The sum of every trade's amount. */
  movedCents: Cents
  /** Holdings left as they are, with why when the engine says. */
  holds: { ticker: string; reasons: ReasonCode[] }[]
  before: RiskSnapshot
  after: RiskSnapshot
  /** Biggest share of risk first. */
  riskSources: RiskSource[]
  mix: MixRow[]
  /** "S&P 500" → "VOO": what each name in the plan became. */
  resolvedTargets: { name: string; ticker: string }[]
  coverage: ProposalCoverage
  /** How the model worked this out, in the engine's words. */
  notes: string[]
}

/** A short, plain label for the scope, e.g. "All accounts" or "Individual ****8443". */
export type ScopeOption = {
  value: ProposalScope
  label: string
  valueCents: Cents | null
}

/** Which AI tier the engine runs on; "unknown" when its health can't be read. */
export type AiTierStatus = "free" | "paid" | "local" | "none" | "unknown"
