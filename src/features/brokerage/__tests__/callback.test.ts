import { describe, expect, it } from "vitest"

import { dashboardPathFor, readPortalReturn } from "../callback"

const read = (query: string) => readPortalReturn(new URLSearchParams(query))

describe("readPortalReturn", () => {
  it("maps each portal status to what we tell the user", () => {
    expect(read("status=SUCCESS&connection_id=abc")).toEqual({
      result: "connected",
      errorCode: null,
    })
    expect(read("status=ERROR&error_code=1086&status_code=400")).toEqual({
      result: "failed",
      errorCode: "1086",
    })
    expect(read("status=ABANDONED")).toEqual({
      result: "cancelled",
      errorCode: null,
    })
  })

  it("treats a missing or unknown status as a failure", () => {
    expect(read("")).toEqual({ result: "failed", errorCode: null })
    expect(read("status=success")).toEqual({
      result: "failed",
      errorCode: null,
    })
  })

  it("drops an error code that isn't a short number, so it's safe to log", () => {
    expect(read("status=ERROR&error_code=%0Afake%20log%20line")).toEqual({
      result: "failed",
      errorCode: null,
    })
  })
})

describe("dashboardPathFor", () => {
  it("points the dashboard at the result", () => {
    expect(dashboardPathFor("connected")).toBe("/dashboard?brokerage=connected")
  })
})
