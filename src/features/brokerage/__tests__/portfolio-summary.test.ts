import { describe, expect, it } from "vitest"

import {
  accountName,
  groupByConnection,
  holdingsValue,
  isSyncing,
  portfolioFacts,
  shareOf,
  sortByValue,
  totalValue,
} from "../portfolio-summary"
import { testAccount, testConnection, testHoldings } from "./test-utils"
import type {
  AccountWithHoldings,
  BrokeragePosition,
  Portfolio,
} from "../types"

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

describe("isSyncing", () => {
  const now = new Date("2026-11-29T10:05:00.000Z")
  const connection = (createdAt: string | null, disabled = false) => ({
    ...testConnection,
    createdAt,
    disabled,
  })

  it("waits for an account whose positions never synced", () => {
    expect(
      isSyncing(
        {
          connections: [testConnection],
          accounts: [account({ holdingsSynced: false })],
        },
        now,
      ),
    ).toBe(true)
  })

  it("waits for a connection made minutes ago that has no accounts yet", () => {
    expect(
      isSyncing(
        { connections: [connection("2026-11-29T10:00:00.000Z")], accounts: [] },
        now,
      ),
    ).toBe(true)
  })

  it("doesn't wait for old, broken or settled connections", () => {
    for (const portfolio of [
      { connections: [connection("2026-11-01T10:00:00.000Z")], accounts: [] },
      { connections: [connection(null)], accounts: [] },
      {
        connections: [connection("2026-11-29T10:00:00.000Z", true)],
        accounts: [],
      },
      { connections: [testConnection], accounts: [account()] },
    ]) {
      expect(isSyncing(portfolio, now)).toBe(false)
    }
  })
})

describe("portfolioFacts", () => {
  it("counts accounts, brokerages and the positions that loaded", () => {
    const portfolio: Portfolio = {
      connections: [testConnection, { ...testConnection, id: "other" }],
      accounts: [
        account(),
        account({ id: "b", holdings: null }),
        account({
          id: "c",
          holdings: {
            ...testHoldings,
            positions: [position("MSFT", 100), position("VTI", 200)],
          },
        }),
      ],
    }

    expect(portfolioFacts(portfolio)).toEqual({
      accounts: 3,
      brokerages: 2,
      holdings: 3,
    })
  })

  it("is all zeros for an empty portfolio", () => {
    expect(portfolioFacts({ connections: [], accounts: [] })).toEqual({
      accounts: 0,
      brokerages: 0,
      holdings: 0,
    })
  })
})

describe("shareOf", () => {
  it.each([
    [25, 100, 0.25],
    [0, 100, 0],
    [100, 100, 1],
    [150, 100, 1],
  ])("%i of %i is %f", (part, whole, share) => {
    expect(shareOf(part, whole)).toBe(share)
  })

  it.each([
    [10, 0],
    [10, -5],
    [-10, 100],
  ])("means nothing for %i of %i", (part, whole) => {
    expect(shareOf(part, whole)).toBeNull()
  })
})

describe("holdingsValue", () => {
  it("adds positions and cash in the account's currency", () => {
    // AAPL $638.09 + cash $596.47
    expect(holdingsValue(testHoldings, "USD")).toBe(123456)
  })

  it("leaves out other currencies, negative cash and unknown values", () => {
    expect(
      holdingsValue(
        {
          ...testHoldings,
          positions: [
            { ...position("SHOP", 5000), currency: "CAD" },
            { ...position("VTI", 1000), currency: null },
            position("???", null),
          ],
          cash: [
            { cents: -300, currency: "USD" },
            { cents: 700, currency: "CAD" },
          ],
        },
        "USD",
      ),
    ).toBe(1000)
  })

  it("is zero without a currency to add up in", () => {
    expect(holdingsValue(testHoldings, null)).toBe(0)
  })
})
