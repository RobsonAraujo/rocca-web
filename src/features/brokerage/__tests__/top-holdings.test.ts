import { describe, expect, it } from "vitest"

import { topHoldings } from "../top-holdings"
import type { AccountWithHoldings, BrokeragePosition } from "../types"

import { testAccount, testConnection, testHoldings } from "./test-utils"

function position(
  symbol: string,
  marketValueCents: number | null,
  overrides: Partial<BrokeragePosition> = {},
): BrokeragePosition {
  return {
    symbol,
    description: `${symbol} Inc.`,
    kind: "stock",
    quantity: "1",
    price: "1",
    marketValueCents,
    currency: "USD",
    ...overrides,
  }
}

function account(
  id: string,
  positions: BrokeragePosition[],
  overrides: Partial<AccountWithHoldings> = {},
): AccountWithHoldings {
  return {
    ...testAccount,
    id,
    holdings: { ...testHoldings, positions, cash: [] },
    ...overrides,
  }
}

function topOf(
  accounts: AccountWithHoldings[],
  options?: Parameters<typeof topHoldings>[1],
) {
  return topHoldings({ connections: [testConnection], accounts }, options)
}

describe("topHoldings", () => {
  it("adds up a symbol held in several accounts and ranks by value", () => {
    const { holdings, others } = topOf([
      account("a", [position("VTI", 300_00), position("AAPL", 400_00)]),
      account("b", [position("VTI", 200_00)]),
    ])

    expect(holdings.map((h) => [h.symbol, h.cents, h.accounts])).toEqual([
      ["VTI", 500_00, 2],
      ["AAPL", 400_00, 1],
    ])
    expect(others).toBe(0)
  })

  it("measures each share against positions and cash, like the allocation", () => {
    const { holdings } = topOf([
      account("a", [position("AAPL", 300_00)], {
        holdings: {
          ...testHoldings,
          positions: [position("AAPL", 300_00)],
          cash: [{ cents: 100_00, currency: "USD" }],
        },
      }),
    ])

    expect(holdings[0]?.share).toBe(0.75)
  })

  it("keeps the largest few and counts the rest", () => {
    const { holdings, others } = topOf(
      [
        account("a", [
          position("A", 500),
          position("B", 400),
          position("C", 300),
          position("D", 200),
        ]),
      ],
      { limit: 2 },
    )

    expect(holdings.map((h) => h.symbol)).toEqual(["A", "B"])
    expect(others).toBe(2)
  })

  it("leaves out accounts outside the total, other currencies and unknown values", () => {
    const { holdings } = topOf([
      account("paper", [position("PAPER", 900_00)], { isPaper: true }),
      account("cad", [position("CAD", 900_00)], {
        totalValue: { cents: 900_00, currency: "CAD" },
      }),
      account("a", [
        position("EUR", 900_00, { currency: "EUR" }),
        position("NOVALUE", null),
        position("", 900_00),
        position("AAPL", 100_00),
      ]),
    ])

    expect(holdings.map((h) => h.symbol)).toEqual(["AAPL"])
  })

  it("adds up only paper accounts in the paper scope", () => {
    const accounts = [
      account("paper", [position("PAPER", 900_00)], { isPaper: true }),
      account("a", [position("AAPL", 100_00)]),
    ]

    expect(
      topOf(accounts, { scope: "paper" }).holdings.map((h) => h.symbol),
    ).toEqual(["PAPER"])
  })

  it("nets shorts against longs and drops what isn't worth anything", () => {
    const { holdings } = topOf([
      account("a", [position("TSLA", 100_00), position("GME", 50_00)]),
      account("b", [position("TSLA", -40_00), position("GME", -50_00)]),
    ])

    expect(holdings.map((h) => [h.symbol, h.cents])).toEqual([["TSLA", 60_00]])
  })

  it("is empty when nothing loaded", () => {
    expect(topOf([account("a", [], { holdings: null })])).toEqual({
      holdings: [],
      others: 0,
    })
  })
})
