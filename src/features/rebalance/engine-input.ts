import {
  type AccountWithHoldings,
  countsIn,
  type Portfolio,
  type PositionKind,
  totalScope,
} from "@/features/brokerage"

import { ALL_ACCOUNTS } from "./constants"
import type { EngineInput, EnginePosition } from "./providers/types"
import type {
  InvestmentPlan,
  NotModelled,
  NotModelledReason,
  ProposalScope,
} from "./types"

/** The one currency the engine models. */
const ENGINE_CURRENCY = "USD"

/** Kinds the engine doesn't model: kept out of the request altogether. */
const LEFT_OUT_KINDS: Partial<Record<PositionKind, NotModelledReason>> = {
  crypto: "crypto",
  option: "option",
  bond: "bond",
}

export type BuiltEngineInput =
  | {
      status: "ok"
      input: EngineInput
      /** Positions we didn't send, and why. */
      leftOut: NotModelled[]
      /** Accounts in the scope whose holdings couldn't be read right now. */
      accountsLeftOut: number
    }
  /** The scope names an account the user doesn't have. */
  | { status: "account_not_found" }
  /** No account in the scope could be read right now. */
  | { status: "holdings_unavailable" }

/**
 * The engine request for `scope` ("all", or one account id): the accounts'
 * positions in SnapTrade's positions/all shape, their cash and the plan.
 * "all" means the accounts the dashboard adds up (real money, or paper when
 * there's no real account). Pure: the portfolio is never stored.
 */
export function buildEngineInput(
  portfolio: Portfolio,
  scope: ProposalScope,
  plan: InvestmentPlan,
): BuiltEngineInput {
  const accounts = accountsIn(portfolio, scope)
  if (!accounts) return { status: "account_not_found" }

  const loaded = accounts.filter((account) => account.holdings !== null)
  if (loaded.length === 0) return { status: "holdings_unavailable" }

  const positions: EnginePosition[] = []
  const leftOut: NotModelled[] = []
  let cashCents = 0

  for (const account of loaded) {
    for (const position of account.holdings?.positions ?? []) {
      const symbol = position.symbol.trim()
      if (!symbol) continue
      const reason = whyLeftOut(position)
      if (reason) {
        leftOut.push({ ticker: symbol, reason })
        continue
      }
      positions.push({
        instrument: {
          symbol,
          kind: position.kind,
          currency: ENGINE_CURRENCY,
        },
        units: position.quantity ?? "0",
        ...(position.price ? { price: position.price } : {}),
        currency: ENGINE_CURRENCY,
      })
    }
    for (const cash of account.holdings?.cash ?? []) {
      if (cash.currency === ENGINE_CURRENCY) cashCents += cash.cents
    }
  }

  return {
    status: "ok",
    input: {
      positions: { results: positions },
      // The engine works in dollars; cents are exact up to 2^53.
      balances: [
        { currency: { code: ENGINE_CURRENCY }, cash: cashCents / 100 },
      ],
      preferences: preferencesFor(plan),
    },
    leftOut: dedupe(leftOut),
    accountsLeftOut: accounts.length - loaded.length,
  }
}

/** The accounts a scope covers, or null when it names an unknown account. */
export function accountsIn(
  portfolio: Portfolio,
  scope: ProposalScope,
): AccountWithHoldings[] | null {
  if (scope === ALL_ACCOUNTS) {
    const kind = totalScope(portfolio)
    return portfolio.accounts.filter((account) => countsIn(account, kind))
  }
  const account = portfolio.accounts.find(({ id }) => id === scope)
  return account ? [account] : null
}

function whyLeftOut(position: {
  kind: PositionKind
  quantity: string | null
  currency: string | null
}): NotModelledReason | null {
  const byKind = LEFT_OUT_KINDS[position.kind]
  if (byKind) return byKind
  if (position.currency && position.currency !== ENGINE_CURRENCY) {
    return "other_currency"
  }
  if (!position.quantity) return "no_quantity"
  return null
}

function preferencesFor(plan: InvestmentPlan): EngineInput["preferences"] {
  return {
    risk_profile: plan.riskProfile,
    targets:
      plan.mode === "targets"
        ? Object.fromEntries(plan.targets.map((t) => [t.name, t.weight]))
        : {},
    untargeted_holdings: plan.untargetedHoldings,
    ...(plan.maxWeight === null
      ? {}
      : { limits: { max_weight: plan.maxWeight } }),
    locked: plan.locked,
  }
}

function dedupe(items: NotModelled[]): NotModelled[] {
  const seen = new Set<string>()
  return items.filter((item) => {
    if (seen.has(item.ticker)) return false
    seen.add(item.ticker)
    return true
  })
}
