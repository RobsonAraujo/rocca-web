import { describe, expect, it } from "vitest"

import { checkupFixture } from "@/features/rebalance/__tests__/test-utils"
import { toCheckup } from "@/features/rebalance/checkup"

import { checkupProgressOf, pathFor } from "../path"

const current = (steps: ReturnType<typeof pathFor>) =>
  steps.filter((step) => step.current).map((step) => step.id)
const done = (steps: ReturnType<typeof pathFor>) =>
  steps.filter((step) => step.done).map((step) => step.id)

describe("pathFor", () => {
  it("starts at connecting a brokerage", () => {
    const steps = pathFor({
      connected: false,
      planSaved: false,
      checkup: "none",
    })
    expect(current(steps)).toEqual(["connect"])
    expect(done(steps)).toEqual([])
  })

  it("asks for the plan next, even once the check-up ran on the defaults", () => {
    const steps = pathFor({
      connected: true,
      planSaved: false,
      checkup: "moves",
    })
    expect(current(steps)).toEqual(["plan"])
    expect(done(steps)).toEqual(["connect", "checkup"])
  })

  it("moves on to making the move once the check-up found some", () => {
    const steps = pathFor({
      connected: true,
      planSaved: true,
      checkup: "moves",
    })
    expect(current(steps)).toEqual(["move"])
  })

  it("is all done when the check-up finds nothing to do", () => {
    const steps = pathFor({
      connected: true,
      planSaved: true,
      checkup: "on_plan",
    })
    expect(current(steps)).toEqual([])
    expect(done(steps)).toEqual(["connect", "plan", "checkup", "move"])
  })

  it("waits on the check-up when it hasn't run", () => {
    const steps = pathFor({ connected: true, planSaved: true, checkup: "none" })
    expect(current(steps)).toEqual(["checkup"])
  })
})

describe("checkupProgressOf", () => {
  const outcome = toCheckup(checkupFixture(), {
    leftOut: [],
    accountsLeftOut: 0,
  })

  it("reads moves, nothing to do, or not yet", () => {
    expect(checkupProgressOf({ status: "done", outcome })).toBe("moves")
    if (outcome.status !== "ok") throw new Error("fixture")
    const none = {
      ...outcome,
      checkup: {
        ...outcome.checkup,
        proposal: { ...outcome.checkup.proposal, trades: [] },
      },
    }
    expect(checkupProgressOf({ status: "done", outcome: none })).toBe("on_plan")
    expect(checkupProgressOf({ status: "waiting" })).toBe("none")
  })

  it("keeps the last result while it runs again", () => {
    expect(
      checkupProgressOf({
        status: "running",
        startedAt: 0,
        previous: { status: "done", outcome },
      }),
    ).toBe("moves")
  })
})
