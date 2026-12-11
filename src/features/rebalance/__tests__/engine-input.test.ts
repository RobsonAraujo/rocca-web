import { describe, expect, it } from "vitest"

import { buildEngineInput } from "../engine-input"
import { DEFAULT_PLAN } from "../service"

import { account, portfolio } from "./test-utils"

describe("buildEngineInput", () => {
  it("sends positions in SnapTrade's positions/all shape with exact decimals", () => {
    const built = buildEngineInput(portfolio(), "all", DEFAULT_PLAN)

    expect(built.status).toBe("ok")
    if (built.status !== "ok") return
    expect(built.input.positions.results).toEqual([
      {
        instrument: { symbol: "NVDA", kind: "stock", currency: "USD" },
        units: "10.5",
        price: "201.15",
        currency: "USD",
      },
    ])
    // Only USD cash, in dollars.
    expect(built.input.balances).toEqual([
      { currency: { code: "USD" }, cash: 1500.25 },
    ])
  })

  it("keeps crypto, options and other currencies out of the request, and says so", () => {
    const withExtras = account({
      holdings: {
        positions: [
          {
            symbol: "BTC",
            description: null,
            kind: "crypto",
            quantity: "1",
            price: "1",
            marketValueCents: 100,
            currency: "USD",
          },
          {
            symbol: "AAPL 250117C",
            description: null,
            kind: "option",
            quantity: "1",
            price: "1",
            marketValueCents: 100,
            currency: "USD",
          },
          {
            symbol: "SHOP",
            description: null,
            kind: "stock",
            quantity: "2",
            price: "1",
            marketValueCents: 200,
            currency: "CAD",
          },
          {
            symbol: "VOO",
            description: null,
            kind: "etf",
            quantity: null,
            price: "1",
            marketValueCents: null,
            currency: "USD",
          },
        ],
        cash: [],
        updatedAt: "2026-12-09T15:00:00.000Z",
      },
    })

    const built = buildEngineInput(portfolio([withExtras]), "all", DEFAULT_PLAN)

    expect(built.status).toBe("ok")
    if (built.status !== "ok") return
    expect(built.input.positions.results).toEqual([])
    expect(built.leftOut).toEqual([
      { ticker: "BTC", reason: "crypto" },
      { ticker: "AAPL 250117C", reason: "option" },
      { ticker: "SHOP", reason: "other_currency" },
      { ticker: "VOO", reason: "no_quantity" },
    ])
  })

  it("adds up real accounts only, and paper ones when there's no real account", () => {
    const real = account({ id: "real" })
    const paper = account({ id: "paper", isPaper: true })

    const both = buildEngineInput(portfolio([real, paper]), "all", DEFAULT_PLAN)
    expect(both.status === "ok" && both.input.positions.results).toHaveLength(1)

    const paperOnly = buildEngineInput(portfolio([paper]), "all", DEFAULT_PLAN)
    expect(
      paperOnly.status === "ok" && paperOnly.input.positions.results,
    ).toHaveLength(1)
  })

  it("runs on one account by id, and refuses an id that isn't the user's", () => {
    const first = account({ id: "first" })
    const second = account({ id: "second", holdings: null })

    expect(
      buildEngineInput(portfolio([first, second]), "first", DEFAULT_PLAN)
        .status,
    ).toBe("ok")
    expect(
      buildEngineInput(portfolio([first]), "someone-elses", DEFAULT_PLAN),
    ).toEqual({
      status: "account_not_found",
    })
    expect(
      buildEngineInput(portfolio([first, second]), "second", DEFAULT_PLAN),
    ).toEqual({
      status: "holdings_unavailable",
    })
  })

  it("counts accounts whose holdings didn't load", () => {
    const built = buildEngineInput(
      portfolio([account({ id: "a" }), account({ id: "b", holdings: null })]),
      "all",
      DEFAULT_PLAN,
    )
    expect(built.status === "ok" && built.accountsLeftOut).toBe(1)
  })

  it("sends the plan as the engine's preferences", () => {
    const built = buildEngineInput(portfolio(), "all", {
      ...DEFAULT_PLAN,
      riskProfile: "aggressive",
      mode: "targets",
      targets: [
        { name: "S&P 500", weight: 0.6 },
        { name: "NVDA", weight: 0.2 },
      ],
      untargetedHoldings: "keep",
      maxWeight: 0.3,
      locked: ["AAPL"],
    })

    expect(built.status === "ok" && built.input.preferences).toEqual({
      risk_profile: "aggressive",
      targets: { "S&P 500": 0.6, NVDA: 0.2 },
      untargeted_holdings: "keep",
      limits: { max_weight: 0.3 },
      locked: ["AAPL"],
    })
  })

  it("sends no targets when Rocca picks the mix, even if some are saved", () => {
    const built = buildEngineInput(portfolio(), "all", {
      ...DEFAULT_PLAN,
      targets: [{ name: "NVDA", weight: 0.5 }],
    })
    expect(built.status === "ok" && built.input.preferences.targets).toEqual({})
    expect(built.status === "ok" && "limits" in built.input.preferences).toBe(
      false,
    )
  })
})
