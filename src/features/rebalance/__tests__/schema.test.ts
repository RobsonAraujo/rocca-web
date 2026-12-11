import { describe, expect, it } from "vitest"

import { inputFromPlan, planFromInput, planInputSchema } from "../schema"
import { DEFAULT_PLAN } from "../service"

const valid = {
  riskProfile: "moderate",
  mode: "targets",
  targets: [
    { name: "S&P 500", percent: 60 },
    { name: "NVDA", percent: 12.5 },
  ],
  untargetedHoldings: "sell",
  maxWeightPercent: null,
  locked: ["aapl", " brk.b "],
}

function issues(input: unknown) {
  const parsed = planInputSchema.safeParse(input)
  return parsed.success
    ? []
    : parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)
}

describe("planInputSchema", () => {
  it("accepts a target mix and turns percentages into fractions", () => {
    const parsed = planInputSchema.parse(valid)
    expect(planFromInput(parsed)).toEqual({
      riskProfile: "moderate",
      mode: "targets",
      targets: [
        { name: "S&P 500", weight: 0.6 },
        { name: "NVDA", weight: 0.125 },
      ],
      untargetedHoldings: "sell",
      maxWeight: null,
      locked: ["AAPL", "BRK.B"],
    })
  })

  it("refuses targets over 100%, duplicates and an empty target mix", () => {
    expect(
      issues({
        ...valid,
        targets: [
          { name: "VOO", percent: 70 },
          { name: "BND", percent: 40 },
        ],
      }),
    ).toContain("targets: Targets add up to more than 100%.")
    expect(
      issues({
        ...valid,
        targets: [
          { name: "S&P 500", percent: 10 },
          { name: "s&p500", percent: 10 },
        ],
      }),
    ).toContain("targets.1.name: This target is already in the list.")
    expect(issues({ ...valid, targets: [] })).toContain(
      "targets: Add at least one target, or let Rocca pick the mix.",
    )
  })

  it("refuses bad percentages, names and tickers", () => {
    expect(
      issues({ ...valid, targets: [{ name: "VOO", percent: 0 }] }),
    ).toHaveLength(1)
    expect(
      issues({ ...valid, targets: [{ name: "VOO", percent: 12.25 }] }),
    ).toContain("targets.0.percent: Use at most one decimal place.")
    expect(
      issues({ ...valid, targets: [{ name: "<script>", percent: 10 }] }),
    ).toHaveLength(1)
    expect(issues({ ...valid, locked: ["not a ticker"] })).toHaveLength(1)
    expect(issues({ ...valid, riskProfile: "yolo" })).toHaveLength(1)
  })

  it("round-trips a stored plan through the form", () => {
    const plan = {
      ...DEFAULT_PLAN,
      mode: "targets" as const,
      targets: [{ name: "Bonds", weight: 0.333 }],
      maxWeight: 0.3,
    }
    const input = inputFromPlan(plan)
    expect(input).toMatchObject({
      targets: [{ name: "Bonds", percent: 33.3 }],
      maxWeightPercent: 30,
    })
    expect(planFromInput(planInputSchema.parse(input)).targets).toEqual([
      { name: "Bonds", weight: 0.333 },
    ])
  })
})
