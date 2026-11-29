import { describe, expect, it } from "vitest"

import { allocationByCategory } from "../allocation"
import {
  categoriesIn,
  consolidateHoldings,
  filterHoldings,
  type HoldingRow,
  sortHoldings,
} from "../holdings"
import type {
  AccountWithHoldings,
  BrokeragePosition,
  Portfolio,
} from "../types"

import { testAccount, testConnection, testHoldings } from "./test-utils"

const apple = testHoldings.positions[0] as BrokeragePosition

function account(
  overrides: Partial<AccountWithHoldings> = {},
): AccountWithHoldings {
  return { ...testAccount, holdings: testHoldings, ...overrides }
}

function portfolioOf(...accounts: AccountWithHoldings[]): Portfolio {
  return { connections: [testConnection], accounts }
}

function rowsOf(...accounts: AccountWithHoldings[]) {
  return consolidateHoldings(portfolioOf(...accounts)).rows
}

describe("consolidateHoldings", () => {
  it("lists positions and cash, largest first, with weights that add to 100%", () => {
    const [aapl, cash] = rowsOf(account())

    expect(aapl).toMatchObject({
      symbol: "AAPL",
      description: "Apple Inc.",
      category: "stocks",
      quantity: "3.5",
      price: "182.31",
      valueCents: 638_09,
      accounts: ["Individual"],
    })
    expect(cash).toMatchObject({
      category: "cash",
      kind: null,
      valueCents: 596_47,
    })
    expect((aapl?.share ?? 0) + (cash?.share ?? 0)).toBeCloseTo(1)
  })

  it("merges the same security across accounts, adding fractional shares exactly", () => {
    const second = account({
      id: "roth",
      name: "Roth IRA",
      holdings: {
        ...testHoldings,
        positions: [
          { ...apple, quantity: "0.1", marketValueCents: 18_23 },
          { ...apple, symbol: "MSFT", description: "Microsoft" },
        ],
        cash: [{ cents: 3_53, currency: "USD" }],
      },
    })
    const rows = rowsOf(
      account({
        holdings: {
          ...testHoldings,
          positions: [{ ...apple, quantity: "0.2" }],
        },
      }),
      second,
    )

    expect(rows.map((row) => row.symbol)).toEqual(["AAPL", "MSFT", ""])
    expect(rows[0]).toMatchObject({
      quantity: "0.3",
      price: "182.31",
      valueCents: 638_09 + 18_23,
      accounts: ["Individual", "Roth IRA"],
    })
    expect(rows[2]).toMatchObject({ valueCents: 600_00 })
  })

  it("keeps the price only when every account reports the same one", () => {
    const [aapl] = rowsOf(
      account(),
      account({
        id: "second",
        holdings: {
          ...testHoldings,
          positions: [{ ...apple, price: null }],
        },
      }),
    )

    expect(aapl?.price).toBeNull()
    expect(aapl?.quantity).toBe("7")
  })

  it("uses the same basis as the allocation, so weights match its shares", () => {
    const portfolio = portfolioOf(account(), account({ id: "second" }))
    const [stocks] = allocationByCategory(portfolio).slices
    const [aapl] = consolidateHoldings(portfolio).rows

    expect(aapl?.share).toBeCloseTo(stocks?.share ?? 0)
  })

  it("leaves out accounts outside the total and counts them", () => {
    const holdings = consolidateHoldings(
      portfolioOf(
        account(),
        account({ id: "paper", isPaper: true }),
        account({
          id: "cad",
          totalValue: { cents: 100_00, currency: "CAD" },
        }),
        account({ id: "broken", holdings: null }),
      ),
    )

    expect(holdings.accountCount).toBe(1)
    expect(holdings.excludedAccounts).toBe(2)
    expect(holdings.missingAccounts).toBe(1)
    expect(holdings.rows).toHaveLength(2)
  })

  it("never merges unnamed positions, and keeps unvalued ones last", () => {
    const rows = rowsOf(
      account({
        holdings: {
          ...testHoldings,
          cash: [],
          positions: [
            { ...apple, symbol: "", description: "Private fund" },
            { ...apple, symbol: "", description: "Another fund" },
            { ...apple, symbol: "XYZ", marketValueCents: null },
          ],
        },
      }),
    )

    expect(rows).toHaveLength(3)
    expect(rows[2]).toMatchObject({ symbol: "XYZ", share: null })
  })

  it("gives negative cash (owed on margin) no weight", () => {
    const [aapl, cash] = rowsOf(
      account({
        holdings: {
          ...testHoldings,
          cash: [{ cents: -50_00, currency: "USD" }],
        },
      }),
    )

    expect(aapl?.share).toBe(1)
    expect(cash).toMatchObject({ valueCents: -50_00, share: null })
  })
})

const rows: HoldingRow[] = [
  row({ id: "a", symbol: "AAPL", description: "Apple Inc.", valueCents: 500 }),
  row({
    id: "v",
    symbol: "VTI",
    description: "Vanguard Total",
    category: "funds",
    valueCents: 900,
  }),
  row({ id: "z", symbol: "ZZZ", description: null, valueCents: null }),
  row({
    id: "c",
    symbol: "",
    description: null,
    category: "cash",
    kind: null,
    valueCents: 100,
  }),
]

function row(overrides: Partial<HoldingRow>): HoldingRow {
  return {
    id: "row",
    category: "stocks",
    kind: "stock",
    symbol: "",
    description: null,
    quantity: null,
    price: null,
    valueCents: 0,
    currency: "USD",
    share: null,
    accounts: [],
    ...overrides,
  }
}

const ids = (list: HoldingRow[]) => list.map((item) => item.id)

describe("filterHoldings", () => {
  it("narrows by category and by symbol or name, ignoring case", () => {
    expect(ids(filterHoldings(rows, { category: "funds", query: "" }))).toEqual(
      ["v"],
    )
    expect(
      ids(filterHoldings(rows, { category: "all", query: " apple " })),
    ).toEqual(["a"])
    expect(ids(filterHoldings(rows, { category: "all", query: "vt" }))).toEqual(
      ["v"],
    )
    expect(filterHoldings(rows, { category: "stocks", query: "vti" })).toEqual(
      [],
    )
  })
})

describe("sortHoldings", () => {
  it("sorts by value either way, with unvalued rows always last", () => {
    expect(
      ids(sortHoldings(rows, { key: "value", direction: "desc" })),
    ).toEqual(["v", "a", "c", "z"])
    expect(ids(sortHoldings(rows, { key: "value", direction: "asc" }))).toEqual(
      ["c", "a", "v", "z"],
    )
  })

  it("sorts by asset name", () => {
    expect(ids(sortHoldings(rows, { key: "asset", direction: "asc" }))).toEqual(
      ["c", "a", "v", "z"],
    )
  })
})

describe("categoriesIn", () => {
  it("lists the categories present, in the filter's order", () => {
    expect(categoriesIn(rows)).toEqual(["stocks", "funds", "cash"])
  })
})
