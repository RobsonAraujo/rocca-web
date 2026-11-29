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
