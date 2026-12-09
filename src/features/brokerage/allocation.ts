import type { Cents } from "@/lib/money"

import { countsIn, TOTAL_CURRENCY, type TotalScope } from "./portfolio-summary"
import type { Portfolio, PositionKind } from "./types"

/*
 * "Where your money is": the portfolio by type of investment, in a few
 * friendly groups. Computed on every render from the live portfolio and
 * never stored (docs/snaptrade-rules.md, rule 2). It describes what the
 * user holds; it doesn't judge it.
 */

export const ALLOCATION_CATEGORIES = [
  "stocks",
  "funds",
  "bonds",
  "crypto",
  "other",
  "cash",
] as const

export type AllocationCategory = (typeof ALLOCATION_CATEGORIES)[number]

const CATEGORY_OF_KIND: Record<PositionKind, AllocationCategory> = {
  stock: "stocks",
  etf: "funds",
  fund: "funds",
  bond: "bonds",
  crypto: "crypto",
  option: "other",
  other: "other",
}

export type AllocationSlice = {
  category: AllocationCategory
  cents: Cents
  /**
   * Part of the positive slices' sum, from 0 to 1. Null for a negative slice
   * (e.g. cash owed on margin), which can't be a piece of a whole.
   */
  share: number | null
}

export type Allocation = {
  /** Largest first; categories with nothing in them are left out. */
  slices: AllocationSlice[]
  /** Accounts in the total whose positions couldn't load, so aren't here. */
  missingAccounts: number
}

/**
 * Adds up positions and cash by category, over the accounts in `scope`
 * and only in the total's currency, so it never mixes dollars with other
 * money (or real money with pretend money).
 */
export function allocationByCategory(
  portfolio: Portfolio,
  scope: TotalScope = "real",
): Allocation {
  const sums = new Map<AllocationCategory, Cents>()
  const add = (category: AllocationCategory, cents: Cents) =>
    sums.set(category, (sums.get(category) ?? 0) + cents)
  let missingAccounts = 0

  for (const account of portfolio.accounts) {
    if (!countsIn(account, scope)) continue
    if (!account.holdings) {
      missingAccounts += 1
      continue
    }
    for (const position of account.holdings.positions) {
      const currency = position.currency ?? account.totalValue?.currency
      if (position.marketValueCents === null || currency !== TOTAL_CURRENCY) {
        continue
      }
      add(CATEGORY_OF_KIND[position.kind], position.marketValueCents)
    }
    for (const cash of account.holdings.cash) {
      if (cash.currency === TOTAL_CURRENCY) add("cash", cash.cents)
    }
  }

  const positiveSum = [...sums.values()].reduce(
    (sum, cents) => sum + Math.max(0, cents),
    0,
  )
  const slices = [...sums]
    .filter(([, cents]) => cents !== 0)
    .map(([category, cents]) => ({
      category,
      cents,
      share: cents > 0 && positiveSum > 0 ? cents / positiveSum : null,
    }))
    .sort((a, b) => b.cents - a.cents)

  return { slices, missingAccounts }
}

/** "46%", or "<1%" for a sliver that would round to nothing. */
export function formatShare(share: number): string {
  const percent = Math.round(share * 100)
  return share > 0 && percent === 0 ? "<1%" : `${percent}%`
}
