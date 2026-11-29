import {
  addDecimals,
  type Cents,
  type Decimal,
  decimalToString,
  parseDecimal,
} from "@/lib/money"

import {
  ALLOCATION_CATEGORIES,
  type AllocationCategory,
  CATEGORY_OF_KIND,
} from "./allocation"
import { accountName, isInTotal, TOTAL_CURRENCY } from "./portfolio-summary"
import type { Portfolio, PositionKind } from "./types"

/*
 * Every holding across the user's accounts, as one table: the same security
 * held in two accounts is one row. Built on every render from the live
 * portfolio and never stored (docs/snaptrade-rules.md, rule 2). It lists
 * what the user holds; it doesn't judge it.
 *
 * Same basis as "Where your money is" (allocation.ts): only the accounts in
 * the total, so the weights here add up to the shares there.
 */

export type HoldingRow = {
  /** Stable across renders, for React keys. */
  id: string
  category: AllocationCategory
  /** Null for cash. */
  kind: PositionKind | null
  /** Empty for cash and for positions the brokerage didn't name. */
  symbol: string
  description: string | null
  /** Exact decimal text, summed across accounts. Null when unknown. */
  quantity: string | null
  /** Price per unit, only when every account reports the same one. */
  price: string | null
  /** Null when the brokerage didn't value it. */
  valueCents: Cents | null
  currency: string
  /** Part of the portfolio's positive value, 0 to 1. Null when it can't be one. */
  share: number | null
  /** The accounts that hold it, by name, one entry per account. */
  accounts: string[]
}

export type Holdings = {
  rows: HoldingRow[]
  /** Accounts the rows come from. */
  accountCount: number
  /** Accounts in the total whose positions couldn't load, so aren't listed. */
  missingAccounts: number
  /** Accounts outside the total (paper, other currencies): not listed here. */
  excludedAccounts: number
}

type Draft = Omit<HoldingRow, "quantity" | "price" | "share"> & {
  quantity: Decimal | null
  /** Every price seen, normalized ("unknown" when missing); kept only if they agree. */
  prices: Set<string>
  /** A position without a quantity makes the sum unknown. */
  quantityKnown: boolean
}

export function consolidateHoldings(portfolio: Portfolio): Holdings {
  const drafts = new Map<string, Draft>()
  const connections = new Map(portfolio.connections.map((c) => [c.id, c]))
  let accountCount = 0
  let missingAccounts = 0
  let excludedAccounts = 0

  for (const account of portfolio.accounts) {
    if (!isInTotal(account)) {
      excludedAccounts += 1
      continue
    }
    if (!account.holdings) {
      missingAccounts += 1
      continue
    }
    accountCount += 1
    const connection = connections.get(account.connectionId)
    const name = connection
      ? accountName(account, connection)
      : (account.name ?? account.maskedNumber)

    account.holdings.positions.forEach((position, index) => {
      const currency =
        position.currency ?? account.totalValue?.currency ?? TOTAL_CURRENCY
      // Unnamed positions can't be matched across accounts: each stays its own row.
      const id = position.symbol
        ? `${position.kind}:${position.symbol}:${currency}`
        : `${account.id}:${index}`
      const draft = drafts.get(id)
      const quantity = toDecimal(position.quantity)
      const price = toDecimal(position.price)

      if (!draft) {
        drafts.set(id, {
          id,
          category: CATEGORY_OF_KIND[position.kind],
          kind: position.kind,
          symbol: position.symbol,
          description: position.description,
          quantity,
          quantityKnown: quantity !== null,
          prices: new Set([priceKey(price)]),
          valueCents: position.marketValueCents,
          currency,
          accounts: [name],
        })
        return
      }
      draft.description ??= position.description
      draft.quantityKnown &&= quantity !== null
      if (draft.quantity && quantity) {
        draft.quantity = addDecimals(draft.quantity, quantity)
      }
      draft.prices.add(priceKey(price))
      draft.valueCents =
        draft.valueCents === null || position.marketValueCents === null
          ? null
          : draft.valueCents + position.marketValueCents
      draft.accounts.push(name)
    })

    for (const cash of account.holdings.cash) {
      const id = `cash:${cash.currency}`
      const draft = drafts.get(id)
      if (draft) {
        draft.valueCents = (draft.valueCents ?? 0) + cash.cents
        draft.accounts.push(name)
      } else {
        drafts.set(id, {
          id,
          category: "cash",
          kind: null,
          symbol: "",
          description: null,
          quantity: null,
          quantityKnown: false,
          prices: new Set(),
          valueCents: cash.cents,
          currency: cash.currency,
          accounts: [name],
        })
      }
    }
  }

  const positiveSum = [...drafts.values()].reduce(
    (sum, draft) => sum + Math.max(0, usdValue(draft) ?? 0),
    0,
  )
  const rows = [...drafts.values()].map(
    ({ quantity, quantityKnown, prices, ...draft }): HoldingRow => {
      const value = usdValue(draft)
      return {
        ...draft,
        quantity: quantity && quantityKnown ? decimalToString(quantity) : null,
        price: agreedPrice(prices),
        share:
          value !== null && value > 0 && positiveSum > 0
            ? value / positiveSum
            : null,
      }
    },
  )

  return {
    rows: sortHoldings(rows, DEFAULT_SORT),
    accountCount,
    missingAccounts,
    excludedAccounts,
  }
}

/** Only US-dollar values add up to the portfolio (like the total). */
function usdValue(row: { valueCents: Cents | null; currency: string }) {
  return row.currency === TOTAL_CURRENCY ? row.valueCents : null
}

const UNKNOWN_PRICE = "unknown"

function priceKey(price: Decimal | null) {
  return price ? decimalToString(price) : UNKNOWN_PRICE
}

function agreedPrice(prices: Set<string>): string | null {
  const [only] = prices
  return prices.size === 1 && only !== undefined && only !== UNKNOWN_PRICE
    ? only
    : null
}

/** The adapter already sends exact decimal text; anything else reads as unknown. */
function toDecimal(value: string | null): Decimal | null {
  if (value === null) return null
  try {
    return parseDecimal(value)
  } catch {
    return null
  }
}

/** The categories present, in the order the filter shows them. */
export function categoriesIn(
  rows: readonly HoldingRow[],
): AllocationCategory[] {
  const present = new Set(rows.map((row) => row.category))
  return ALLOCATION_CATEGORIES.filter((category) => present.has(category))
}

export type HoldingsFilter = {
  category: AllocationCategory | "all"
  /** Matched against the symbol and the description, ignoring case. */
  query: string
}

export function filterHoldings(
  rows: readonly HoldingRow[],
  { category, query }: HoldingsFilter,
): HoldingRow[] {
  const needle = query.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (category === "all" || row.category === category) &&
      (!needle ||
        row.symbol.toLowerCase().includes(needle) ||
        (row.description?.toLowerCase().includes(needle) ?? false)),
  )
}

export type HoldingsSort = {
  key: "value" | "asset"
  direction: "asc" | "desc"
}

export const DEFAULT_SORT: HoldingsSort = { key: "value", direction: "desc" }

/** Rows without a value always go last, whichever way the column is sorted. */
export function sortHoldings(
  rows: readonly HoldingRow[],
  { key, direction }: HoldingsSort,
): HoldingRow[] {
  const sign = direction === "asc" ? 1 : -1
  return [...rows].sort((a, b) => {
    if (key === "value") {
      if (a.valueCents === null || b.valueCents === null) {
        if (a.valueCents !== b.valueCents) return a.valueCents === null ? 1 : -1
      } else if (a.valueCents !== b.valueCents) {
        return sign * (a.valueCents - b.valueCents)
      }
      return assetName(a).localeCompare(assetName(b))
    }
    return sign * assetName(a).localeCompare(assetName(b))
  })
}

function assetName(row: HoldingRow) {
  return row.symbol || row.description || ""
}
