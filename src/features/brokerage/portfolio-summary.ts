import type { Cents } from "@/lib/money"

import type {
  AccountWithHoldings,
  BrokerageConnection,
  BrokeragePosition,
  Portfolio,
} from "./types"

/** The one currency we add up. Other currencies are shown but not summed. */
export const TOTAL_CURRENCY = "USD"

export type PortfolioTotal = {
  cents: Cents
  /** Accounts in the total. */
  counted: number
  /** Paper accounts, other currencies, or no value reported. */
  notCounted: number
}

/** Adds up real (non-paper) USD accounts, by the value their brokerage reports. */
export function totalValue(portfolio: Portfolio): PortfolioTotal {
  let cents = 0
  let counted = 0
  for (const account of portfolio.accounts) {
    if (isInTotal(account)) {
      cents += account.totalValue?.cents ?? 0
      counted += 1
    }
  }
  return { cents, counted, notCounted: portfolio.accounts.length - counted }
}

export function isInTotal(account: AccountWithHoldings): boolean {
  return !account.isPaper && account.totalValue?.currency === TOTAL_CURRENCY
}

/** Largest first; positions without a value go last, then by symbol. */
export function sortByValue(
  positions: readonly BrokeragePosition[],
): BrokeragePosition[] {
  return [...positions].sort((a, b) => {
    if (a.marketValueCents === null || b.marketValueCents === null) {
      if (a.marketValueCents !== b.marketValueCents) {
        return a.marketValueCents === null ? 1 : -1
      }
    } else if (a.marketValueCents !== b.marketValueCents) {
      return b.marketValueCents - a.marketValueCents
    }
    return a.symbol.localeCompare(b.symbol)
  })
}

/** Each connection with its accounts, in the provider's order. */
export function groupByConnection(portfolio: Portfolio): {
  connection: BrokerageConnection
  accounts: AccountWithHoldings[]
}[] {
  return portfolio.connections.map((connection) => ({
    connection,
    accounts: portfolio.accounts.filter(
      (account) => account.connectionId === connection.id,
    ),
  }))
}

export function accountName(
  account: AccountWithHoldings,
  connection: BrokerageConnection,
): string {
  return account.name ?? `${connection.brokerageName} account`
}

/** A new connection with no accounts yet is still syncing for this long. */
export const NEW_CONNECTION_SYNC_MS = 10 * 60 * 1000

/**
 * Whether the provider is still filling in this portfolio: an account whose
 * positions were never synced, or a connection made minutes ago that has no
 * accounts yet. Older connections without accounts just have none.
 */
export function isSyncing(portfolio: Portfolio, now: Date): boolean {
  if (portfolio.accounts.some((account) => !account.holdingsSynced)) {
    return true
  }
  return portfolio.connections.some((connection) => {
    if (connection.disabled || !connection.createdAt) return false
    const hasAccounts = portfolio.accounts.some(
      (account) => account.connectionId === connection.id,
    )
    const age = now.getTime() - new Date(connection.createdAt).getTime()
    return !hasAccounts && age < NEW_CONNECTION_SYNC_MS
  })
}

/**
 * When the stalest account in the total was last read from its brokerage
 * (ISO, UTC): the honest "as of" for the whole total. Null when none says.
 */
export function oldestHoldingsUpdate(portfolio: Portfolio): string | null {
  let oldest: string | null = null
  for (const account of portfolio.accounts) {
    const updatedAt = account.holdings?.updatedAt
    if (!isInTotal(account) || !updatedAt) continue
    if (oldest === null || Date.parse(updatedAt) < Date.parse(oldest)) {
      oldest = updatedAt
    }
  }
  return oldest
}

/** Positions across every connected account, as each account row counts them. */
export function holdingsCount(portfolio: Portfolio): number {
  return portfolio.accounts.reduce(
    (count, account) => count + (account.holdings?.positions.length ?? 0),
    0,
  )
}
