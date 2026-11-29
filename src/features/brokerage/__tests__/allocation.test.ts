import { describe, expect, it } from "vitest"

import { allocationByCategory, formatShare } from "../allocation"
import type { AccountWithHoldings, BrokeragePosition } from "../types"

import { testAccount, testConnection, testHoldings } from "./test-utils"

function position(
  kind: BrokeragePosition["kind"],
  marketValueCents: number | null,
  currency: string | null = "USD",
): BrokeragePosition {
  return {
    symbol: kind.toUpperCase(),
    description: null,
    kind,
    quantity: "1",
    price: "1",
    marketValueCents,
    currency,
  }
}

function account(
  overrides: Partial<AccountWithHoldings> = {},
): AccountWithHoldings {
  return { ...testAccount, holdings: testHoldings, ...overrides }
}

function allocationOf(...accounts: AccountWithHoldings[]) {
  return allocationByCategory({ connections: [testConnection], accounts })
}

describe("allocationByCategory", () => {
  it("groups positions into friendly categories, largest first, with cash", () => {
    const { slices, missingAccounts } = allocationOf(
      account({
        holdings: {
          ...testHoldings,
          positions: [
            position("stock", 600_00),
            position("etf", 250_00),
            position("fund", 50_00),
            position("crypto", 25_00),
            position("option", 10_00),
          ],
          cash: [{ cents: 65_00, currency: "USD" }],
        },
      }),
    )

    expect(slices.map(({ category, cents }) => [category, cents])).toEqual([
      ["stocks", 600_00],
      ["funds", 300_00],
      ["cash", 65_00],
      ["crypto", 25_00],
      ["other", 10_00],
    ])
    expect(slices[0]?.share).toBeCloseTo(0.6)
    expect(missingAccounts).toBe(0)
  })

  it("adds up the same category across accounts", () => {
    const { slices } = allocationOf(account(), account({ id: "second" }))

    expect(slices).toEqual([
      { category: "stocks", cents: 2 * 638_09, share: expect.any(Number) },
      { category: "cash", cents: 2 * 596_47, share: expect.any(Number) },
    ])
  })

  it("leaves out paper accounts, other currencies and unvalued positions", () => {
    const { slices } = allocationOf(
      account({ isPaper: true }),
      account({
        id: "cad",
        totalValue: { cents: 100_00, currency: "CAD" },
      }),
      account({
        id: "mixed",
        holdings: {
          ...testHoldings,
          positions: [
            position("stock", 100_00),
            position("stock", 999_00, "CAD"),
            position("etf", null),
            // No currency of its own: the account's (USD) applies.
            position("bond", 40_00, null),
          ],
          cash: [
            { cents: 20_00, currency: "USD" },
            { cents: 500_00, currency: "EUR" },
          ],
        },
      }),
    )

    expect(slices.map(({ category, cents }) => [category, cents])).toEqual([
      ["stocks", 100_00],
      ["bonds", 40_00],
      ["cash", 20_00],
    ])
  })

  it("counts accounts in the total whose positions didn't load", () => {
    const { slices, missingAccounts } = allocationOf(
      account(),
      account({ id: "down", holdings: null }),
      account({ id: "paper-down", isPaper: true, holdings: null }),
    )

    expect(missingAccounts).toBe(1)
    expect(slices).toHaveLength(2)
  })

  it("gives a negative slice no share, so the rest still adds up to 100%", () => {
    const { slices } = allocationOf(
      account({
        holdings: {
          ...testHoldings,
          positions: [position("stock", 300_00), position("etf", 100_00)],
          cash: [{ cents: -50_00, currency: "USD" }],
        },
      }),
    )

    expect(slices.map(({ category, share }) => [category, share])).toEqual([
      ["stocks", 0.75],
      ["funds", 0.25],
      ["cash", null],
    ])
  })

  it("is empty for a portfolio with nothing to break down", () => {
    expect(
      allocationOf(
        account({ holdings: { ...testHoldings, positions: [], cash: [] } }),
      ).slices,
    ).toEqual([])
  })
})

describe("formatShare", () => {
  it("rounds to whole percents and never shows a sliver as 0%", () => {
    expect(formatShare(0.4567)).toBe("46%")
    expect(formatShare(1)).toBe("100%")
    expect(formatShare(0.004)).toBe("<1%")
    expect(formatShare(0)).toBe("0%")
  })
})
