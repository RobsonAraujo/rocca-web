import type { Cents } from "@/lib/money"

import { allocationByCategory } from "./allocation"
import { countsIn, type TotalScope } from "./portfolio-summary"
import { type TopHolding, topHoldings } from "./top-holdings"
import type { Portfolio } from "./types"

/*
 * The facts under the total: how much sits in cash, the single largest
 * holding, and how many holdings there are. Computed on every render from
 * the live portfolio and never stored (docs/snaptrade-rules.md, rule 2).
 * Facts, never a judgment.
 */

export type PortfolioHighlights = {
  /**
   * Cash across the accounts whose positions loaded, with its share of
   * "Where your money is". Null when no positions loaded at all.
   */
  cash: { cents: Cents; share: number | null } | null
  /** The largest holding added up across accounts, if there's one. */
  largest: TopHolding | null
  /** How many different holdings are worth more than zero. */
  holdings: number
  /** How many accounts hold any position. */
  accounts: number
}

export function portfolioHighlights(
  portfolio: Portfolio,
  scope: TotalScope = "real",
): PortfolioHighlights {
  const { slices } = allocationByCategory(portfolio, scope)
  const cash = slices.find((slice) => slice.category === "cash")
  const { holdings, others } = topHoldings(portfolio, { limit: 1, scope })

  return {
    cash:
      slices.length === 0
        ? null
        : { cents: cash?.cents ?? 0, share: cash ? cash.share : 0 },
    largest: holdings[0] ?? null,
    holdings: holdings.length + others,
    accounts: portfolio.accounts.filter(
      (account) =>
        countsIn(account, scope) &&
        (account.holdings?.positions.length ?? 0) > 0,
    ).length,
  }
}
