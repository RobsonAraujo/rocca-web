import type { Cents } from "@/lib/money"

import { allocationByCategory } from "./allocation"
import { countsIn, TOTAL_CURRENCY, type TotalScope } from "./portfolio-summary"
import type { Portfolio, PositionKind } from "./types"

/*
 * "What you own most": positions added up by symbol across the accounts in
 * the total (see `TotalScope`), so a fund held in two accounts reads as one holding. Computed
 * on every render from the live portfolio and never stored
 * (docs/snaptrade-rules.md, rule 2). It describes what the user holds; it
 * doesn't judge it.
 */

export type TopHolding = {
  symbol: string
  description: string | null
  kind: PositionKind
  cents: Cents
  /**
   * Part of everything in "Where your money is" (positions and cash), from
   * 0 to 1, so the two sections' percentages agree.
   */
  share: number
  /** How many accounts hold it. */
  accounts: number
}

export type TopHoldings = {
  /** Largest first, at most `limit`. */
  holdings: TopHolding[]
  /** Holdings left out of the list. */
  others: number
}

type Sum = Omit<TopHolding, "share" | "accounts"> & { accounts: Set<string> }

/**
 * The largest holdings across accounts, in the total's currency only. A
 * position without a symbol is left out: there's nothing to add it up by.
 * Short positions net against the same symbol's long ones, and anything
 * that isn't worth more than zero overall isn't listed.
 */
export function topHoldings(
  portfolio: Portfolio,
  { limit = 5, scope = "real" }: { limit?: number; scope?: TotalScope } = {},
): TopHoldings {
  const sums = new Map<string, Sum>()

  for (const account of portfolio.accounts) {
    if (!countsIn(account, scope) || !account.holdings) continue
    for (const position of account.holdings.positions) {
      const currency = position.currency ?? account.totalValue?.currency
      const symbol = position.symbol.trim()
      if (
        !symbol ||
        position.marketValueCents === null ||
        currency !== TOTAL_CURRENCY
      ) {
        continue
      }
      const sum = sums.get(symbol) ?? {
        symbol,
        description: null,
        kind: position.kind,
        cents: 0,
        accounts: new Set<string>(),
      }
      sum.cents += position.marketValueCents
      sum.description ??= position.description
      sum.accounts.add(account.id)
      sums.set(symbol, sum)
    }
  }

  const whole = allocationByCategory(portfolio, scope).slices.reduce(
    (total, slice) => total + Math.max(0, slice.cents),
    0,
  )
  const ranked = [...sums.values()]
    .filter((sum) => sum.cents > 0)
    .sort((a, b) => b.cents - a.cents || a.symbol.localeCompare(b.symbol))

  return {
    holdings: ranked.slice(0, limit).map((sum) => ({
      ...sum,
      share: whole > 0 ? Math.min(1, sum.cents / whole) : 0,
      accounts: sum.accounts.size,
    })),
    others: Math.max(0, ranked.length - limit),
  }
}
