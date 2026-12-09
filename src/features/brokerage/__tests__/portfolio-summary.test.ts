import { describe, expect, it } from "vitest"

import {
  accountName,
  groupByConnection,
  holdingsValue,
  countsIn,
  dataAsOf,
  isSyncing,
  shareOf,
  sortByValue,
  totalScope,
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

describe("totalScope", () => {
  const usd = { cents: 100_00, currency: "USD" }

  it("adds up real money whenever there's a real USD account", () => {
    const portfolio: Portfolio = {
      connections: [testConnection],
      accounts: [
        account({ id: "real", totalValue: usd }),
        account({ id: "paper", isPaper: true, totalValue: usd }),
      ],
    }

    expect(totalScope(portfolio)).toBe("real")
    expect(totalValue(portfolio, "real").counted).toBe(1)
  })

  it("falls back to paper money when every USD account is paper", () => {
    const portfolio: Portfolio = {
      connections: [testConnection],
      accounts: [
        account({ id: "p1", isPaper: true, totalValue: usd }),
        account({
          id: "p2",
          isPaper: true,
          totalValue: { cents: 50_00, currency: "USD" },
        }),
        account({ id: "cad", totalValue: { cents: 999_00, currency: "CAD" } }),
      ],
    }

    expect(totalScope(portfolio)).toBe("paper")
    expect(totalValue(portfolio, "paper")).toEqual({
      cents: 150_00,
      counted: 2,
      notCounted: 1,
    })
  })

  it("stays on real money when there's nothing to add up", () => {
    expect(totalScope({ connections: [], accounts: [] })).toBe("real")
    expect(
      totalScope({
        connections: [testConnection],
        accounts: [
          account({ isPaper: true, totalValue: { cents: 1, currency: "CAD" } }),
        ],
      }),
    ).toBe("real")
  })

  it("never counts the other kind of money", () => {
    const paper = account({ isPaper: true })
    const real = account()

    expect(countsIn(paper, "paper")).toBe(true)
    expect(countsIn(paper, "real")).toBe(false)
    expect(countsIn(real, "real")).toBe(true)
    expect(countsIn(real, "paper")).toBe(false)
  })
})

describe("dataAsOf", () => {
  it("is the oldest holdings read among the accounts in the total", () => {
    const at = (updatedAt: string) => ({ ...testHoldings, updatedAt })
    const portfolio: Portfolio = {
      connections: [testConnection],
      accounts: [
        account({ id: "a", holdings: at("2026-12-09T15:00:00.000Z") }),
        account({ id: "b", holdings: at("2026-12-09T09:30:00.000Z") }),
        account({ id: "c", holdings: null }),
        account({
          id: "paper",
          isPaper: true,
          holdings: at("2026-12-01T00:00:00.000Z"),
        }),
      ],
    }

    expect(dataAsOf(portfolio)).toBe("2026-12-09T09:30:00.000Z")
    expect(dataAsOf(portfolio, "paper")).toBe("2026-12-01T00:00:00.000Z")
  })

  it("is null when no holdings loaded", () => {
    expect(
      dataAsOf({
        connections: [testConnection],
        accounts: [account({ holdings: null })],
      }),
    ).toBeNull()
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
