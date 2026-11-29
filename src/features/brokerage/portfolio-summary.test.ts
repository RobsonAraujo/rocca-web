import { describe, expect, it } from "vitest"

import {
  accountName,
  groupByConnection,
  sortByValue,
  totalValue,
} from "./portfolio-summary"
import { testAccount, testConnection, testHoldings } from "./test-utils"
import type { AccountWithHoldings, BrokeragePosition, Portfolio } from "./types"

const account = (
  overrides: Partial<AccountWithHoldings> = {},
): AccountWithHoldings => ({
  ...testAccount,
  holdings: testHoldings,
  ...overrides,
})

const position = (
  symbol: string,
  marketValueCents: number | null,
): BrokeragePosition => ({
  symbol,
  description: null,
  kind: "stock",
  quantity: "1",
  price: null,
  marketValueCents,
  currency: "USD",
})

describe("totalValue", () => {
  it("adds up real USD accounts and counts the rest separately", () => {
    const portfolio: Portfolio = {
      connections: [testConnection],
      accounts: [
        account({ id: "a", totalValue: { cents: 100_00, currency: "USD" } }),
        account({ id: "b", totalValue: { cents: 250_50, currency: "USD" } }),
        account({ id: "paper", isPaper: true }),
        account({ id: "cad", totalValue: { cents: 999_00, currency: "CAD" } }),
        account({ id: "none", totalValue: null }),
      ],
    }

    expect(totalValue(portfolio)).toEqual({
      cents: 350_50,
      counted: 2,
      notCounted: 3,
    })
  })
})

describe("sortByValue", () => {
  it("puts the largest first and unvalued positions last", () => {
    const sorted = sortByValue([
      position("SMALL", 10),
      position("NONE-B", null),
      position("BIG", 1000),
      position("NONE-A", null),
      position("SHORT", -500),
    ])

    expect(sorted.map(({ symbol }) => symbol)).toEqual([
      "BIG",
      "SMALL",
      "SHORT",
      "NONE-A",
      "NONE-B",
    ])
  })
})

describe("groupByConnection", () => {
  it("keeps each account under its connection, even an empty one", () => {
    const other = { ...testConnection, id: "other" }
    const portfolio: Portfolio = {
      connections: [testConnection, other],
      accounts: [account()],
    }

    expect(groupByConnection(portfolio)).toEqual([
      { connection: testConnection, accounts: [account()] },
      { connection: other, accounts: [] },
    ])
  })
})

describe("accountName", () => {
  it("falls back to the brokerage's name", () => {
    expect(accountName(account({ name: null }), testConnection)).toBe(
      "Robinhood account",
    )
    expect(accountName(account(), testConnection)).toBe("Individual")
  })
})
