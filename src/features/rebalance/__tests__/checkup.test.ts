import { describe, expect, it } from "vitest"

import { type CheckupOutcome, nextStepFor, toCheckup } from "../checkup"
import { checkupContent } from "../content"

import { checkupFixture, recommendationFixture } from "./test-utils"

const context = { leftOut: [], accountsLeftOut: 0 }

/** The fixture with every price in, so only the plan and the trades decide. */
function settled(overrides: Record<string, unknown> = {}): CheckupOutcome {
  const recommendation = {
    ...recommendationFixture(),
    coverage: { unpriced: [], frozen: [], fetching: [] },
    ...overrides,
  }
  return toCheckup(checkupFixture({ recommendation }), context)
}

describe("toCheckup", () => {
  it("maps the engine's insights to the app's, with the proposal", () => {
    const outcome = toCheckup(checkupFixture(), context)

    expect(outcome.status).toBe("ok")
    if (outcome.status !== "ok") return
    expect(outcome.checkup.level).toBe("needs_attention")
    expect(outcome.checkup.insights).toEqual([
      {
        code: "risk_above_plan",
        severity: "attention",
        now: 0.3003,
        plan: 0.2163,
      },
      {
        code: "concentrated",
        severity: "attention",
        ticker: "NVDA",
        weight: 0.3019,
        riskShare: 0.4153,
        cap: 0.25,
        capIsYours: true,
      },
      { code: "high_cash", severity: "info", now: 0.2251, plan: 0.0649 },
    ])
    expect(outcome.checkup.proposal.trades[0]).toMatchObject({
      ticker: "VOO",
      action: "BUY",
      amountCents: 385289,
    })
  })

  it("has nothing to show when the engine couldn't model anything", () => {
    const outcome = toCheckup(
      checkupFixture({
        status: "insufficient_data",
        level: null,
        insights: [],
        recommendation: {
          status: "insufficient_data",
          coverage: { unpriced: ["ZZZ"], fetching: ["ZZZ"] },
        },
      }),
      context,
    )
    expect(outcome).toEqual({
      status: "insufficient_data",
      coverage: {
        notModelled: [{ ticker: "ZZZ", reason: "no_prices" }],
        fetching: ["ZZZ"],
        accountsLeftOut: 0,
      },
    })
  })
})

describe("nextStepFor", () => {
  it("asks for a plan first: until then the check-up uses the defaults", () => {
    expect(nextStepFor(settled(), false)).toEqual({ kind: "set_plan" })
  })

  it("suggests the biggest move even when some tickers are still fetching", () => {
    // Fixture leaves MSFT in coverage.fetching; the proposal already has trades.
    const step = nextStepFor(toCheckup(checkupFixture(), context), true)
    expect(step).toMatchObject({
      kind: "trade",
      count: 5,
      trade: { ticker: "VOO", action: "BUY" },
    })
  })

  it("suggests the biggest move, and how many there are", () => {
    const step = nextStepFor(settled(), true)
    expect(step).toMatchObject({
      kind: "trade",
      count: 5,
      trade: { ticker: "VOO", action: "BUY" },
    })
  })

  it("says there's nothing to do when there are no moves", () => {
    expect(nextStepFor(settled({ trades: [] }), true)).toEqual({
      kind: "on_plan",
    })
  })

  it("waits for prices when there are no moves yet and some are downloading", () => {
    expect(
      nextStepFor(
        settled({ trades: [], coverage: { fetching: ["FXAIX", "SPAXX"] } }),
        true,
      ),
    ).toEqual({ kind: "wait_prices", tickers: ["FXAIX", "SPAXX"] })
  })

  it("waits for prices when nothing could be checked and some are downloading", () => {
    const outcome: CheckupOutcome = {
      status: "insufficient_data",
      coverage: {
        notModelled: [{ ticker: "ZZZ", reason: "no_prices" }],
        fetching: ["ZZZ"],
        accountsLeftOut: 0,
      },
    }
    expect(nextStepFor(outcome, true)).toEqual({
      kind: "wait_prices",
      tickers: ["ZZZ"],
    })
  })

  it("says so when nothing could be checked and nothing is downloading", () => {
    const outcome: CheckupOutcome = {
      status: "insufficient_data",
      coverage: { notModelled: [], fetching: [], accountsLeftOut: 0 },
    }
    expect(nextStepFor(outcome, true)).toEqual({ kind: "no_data" })
  })
})

describe("checkupContent", () => {
  it("keeps every insight title short (six words at most)", () => {
    const titles = [
      checkupContent.insights.risk_above_plan.title,
      checkupContent.insights.risk_below_plan.title,
      checkupContent.insights.risk_on_plan.title,
      checkupContent.insights.concentrated.title("NVDA"),
      checkupContent.insights.few_holdings.title,
      checkupContent.insights.high_cash.title("23%"),
      checkupContent.insights.on_plan.title,
    ]
    for (const title of titles) {
      expect(title.split(" ").length).toBeLessThanOrEqual(6)
    }
  })
})
