import { describe, expect, it } from "vitest"

import { REASON_CODES } from "../constants"
import { reasonContent } from "../content"
import { summaryOf, tradeListText, verdictOf } from "../format"
import { toProposal } from "../proposal"

import { recommendationFixture } from "./test-utils"

const context = {
  leftOut: [{ ticker: "BTC", reason: "crypto" as const }],
  accountsLeftOut: 0,
}

function proposal() {
  const outcome = toProposal(recommendationFixture(), context)
  if (outcome.status !== "ok") throw new Error("expected a proposal")
  return outcome.proposal
}

describe("toProposal", () => {
  it("turns the engine's dollars into exact cents and shares into decimal text", () => {
    const voo = proposal().trades[0]

    expect(voo).toMatchObject({
      ticker: "VOO",
      action: "BUY",
      shares: "5.784425",
      amountCents: 385289,
      price: "666.08",
      weights: { target: 0.6 },
    })
    expect(proposal().valueCents).toBe(666245)
    expect(proposal().movedCents).toBe(385289 + 188621 + 126475 + 99559 + 62977)
  })

  it("keeps the reasons the app has words for, and only http(s) news links", () => {
    const nvda = proposal().trades.find((trade) => trade.ticker === "NVDA")

    expect(nvda?.reasons).toEqual([
      "high_risk_contribution",
      "rebalance_to_target",
      "model_tilt_within_tolerance",
    ])
    expect(nvda?.news[0]?.url).toMatch(/^https:\/\//)

    const tampered = recommendationFixture()
    const asset = tampered.assets.find((a) => a.ticker === "NVDA")
    asset?.reason_codes.push("brand_new_code")
    asset?.news_evidence?.push({ headline: "x", url: "javascript:alert(1)" })
    const outcome = toProposal(tampered, context)
    const trade =
      outcome.status === "ok"
        ? outcome.proposal.trades.find((t) => t.ticker === "NVDA")
        : null
    expect(trade?.reasons).not.toContain("brand_new_code")
    expect(trade?.news.some((item) => item.url?.startsWith("javascript"))).toBe(
      false,
    )
  })

  it("compares each holding's share of money with its share of risk", () => {
    const [top] = proposal().riskSources

    expect(top?.ticker).toBe("NVDA")
    expect(top?.risk).toBeCloseTo(0.6099)
    // 30.19% of the portfolio, 22.51% cash: 39% of the invested money.
    expect(top?.money).toBeCloseTo(0.3019 / (1 - 0.2251))
  })

  it("lists the mix before and after with cash last", () => {
    const mix = proposal().mix
    expect(mix.at(-1)).toEqual({ label: "Cash", before: 0.2251, after: 0.0649 })
    expect(mix[0]?.label).toBe("VOO")
  })

  it("says what was left out and what's being fetched", () => {
    expect(proposal().coverage).toEqual({
      notModelled: [
        { ticker: "BTC", reason: "crypto" },
        { ticker: "MSFT", reason: "no_prices" },
      ],
      fetching: ["MSFT"],
      accountsLeftOut: 0,
    })
    expect(proposal().resolvedTargets).toEqual([
      { name: "S&P 500", ticker: "VOO" },
    ])
  })

  it("reports insufficient data instead of a proposal", () => {
    const outcome = toProposal(
      {
        ...recommendationFixture(),
        status: "insufficient_data",
        current: null,
        after_trades: null,
      },
      { leftOut: [], accountsLeftOut: 1 },
    )
    expect(outcome.status).toBe("insufficient_data")
  })

  it("reads as one verdict and a summary line", () => {
    expect(verdictOf(proposal())).toBe(
      "This proposal lowers your yearly swing from 30% to 22%",
    )
    expect(summaryOf(proposal())).toBe(
      "5 trades · $8,629 moved · prices as of Dec 8, 2026",
    )
    expect(tradeListText(proposal()).split("\n")[0]).toBe(
      "BUY 5.784425 VOO (~$3,852.89)",
    )
  })
})

describe("reason copy", () => {
  it("has words for every reason code the engine sends", () => {
    for (const code of REASON_CODES) {
      expect(reasonContent[code].label).not.toBe("")
      expect(reasonContent[code].explain).not.toBe("")
    }
  })
})
