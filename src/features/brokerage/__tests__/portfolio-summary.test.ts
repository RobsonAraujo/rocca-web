import { describe, expect, it } from "vitest"

import {
  accountName,
  groupByConnection,
  holdingsCount,
  isSyncing,
  oldestHoldingsUpdate,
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

describe("oldestHoldingsUpdate", () => {
  it("dates the total by its stalest account, ignoring ones outside it", () => {
    const at = (
      updatedAt: string,
      overrides: Partial<AccountWithHoldings> = {},
    ) => account({ holdings: { ...testHoldings, updatedAt }, ...overrides })

    expect(
      oldestHoldingsUpdate({
        connections: [testConnection],
        accounts: [
          at("2026-11-28T15:00:00.000Z"),
          at("2026-11-28T09:30:00.000Z", { id: "older" }),
          at("2026-11-01T00:00:00.000Z", { id: "paper", isPaper: true }),
          account({ id: "broken", holdings: null }),
        ],
      }),
    ).toBe("2026-11-28T09:30:00.000Z")
  })

  it("has no date when no account in the total has holdings", () => {
    expect(
      oldestHoldingsUpdate({ connections: [testConnection], accounts: [] }),
    ).toBeNull()
  })
})

describe("holdingsCount", () => {
  it("adds up positions in every account, paper ones included", () => {
    expect(
      holdingsCount({
        connections: [testConnection],
        accounts: [
          account(),
          account({ id: "paper", isPaper: true }),
          account({ id: "broken", holdings: null }),
        ],
      }),
    ).toBe(2)
  })
})
