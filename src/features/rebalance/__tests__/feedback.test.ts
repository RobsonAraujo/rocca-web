import { afterEach, describe, expect, it, vi } from "vitest"

import { feedbackText } from "../components/feedback-notice"
import { rebalanceContent } from "../content"
import { feedbackForError, PortfolioReadError } from "../errors"
import { FEEDBACK_CODES, formatWait, readApiResult } from "../feedback"
import { EngineError } from "../providers/types"

afterEach(() => {
  vi.restoreAllMocks()
})

describe("readApiResult", () => {
  it("reads ok answers, our error envelope, and anything else as generic", () => {
    expect(
      readApiResult({
        kind: "response",
        status: 200,
        body: { status: "ok", data: 1 },
      }),
    ).toEqual({
      status: "ok",
      data: 1,
    })
    expect(
      readApiResult({
        kind: "response",
        status: 429,
        body: { status: "error", code: "quota", retryAfterSeconds: null },
      }),
    ).toEqual({ status: "error", code: "quota", retryAfterSeconds: null })
    expect(
      readApiResult({ kind: "response", status: 502, body: "<html>" }),
    ).toMatchObject({ code: "generic" })
    expect(
      readApiResult({
        kind: "response",
        status: 500,
        body: { status: "error", code: "nope" },
      }),
    ).toMatchObject({
      code: "generic",
    })
    expect(readApiResult({ kind: "network" })).toMatchObject({
      code: "offline",
    })
    expect(readApiResult({ kind: "aborted" })).toEqual({ status: "aborted" })
  })
})

describe("feedback copy", () => {
  it("has a title and a next step for every code", () => {
    for (const code of FEEDBACK_CODES) {
      expect(rebalanceContent.feedback[code].title).not.toBe("")
      expect(rebalanceContent.feedback[code].body).not.toBe("")
    }
  })

  it("adds the provider's wait when it gave one", () => {
    expect(
      feedbackText({
        status: "error",
        code: "ai_rate_limited",
        retryAfterSeconds: 3600,
      }).body,
    ).toMatch(/wait about 60 minutes\.$/)
    expect(formatWait(42)).toBe("about 40 seconds")
    expect(formatWait(7200)).toBe("about 2 hours")
  })
})

describe("feedbackForError", () => {
  it("maps engine kinds to what the user is told, and logs no portfolio data", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const error = vi.spyOn(console, "error").mockImplementation(() => {})

    expect(
      feedbackForError(
        new EngineError("ai_rate_limited", "Engine chat failed with HTTP 502", {
          retryAfterSeconds: 30,
        }),
        "[t]",
      ),
    ).toEqual({
      status: "error",
      code: "ai_rate_limited",
      retryAfterSeconds: 30,
    })
    expect(
      feedbackForError(new EngineError("unauthorized", "x"), "[t]"),
    ).toMatchObject({ code: "engine_unavailable" })
    expect(
      feedbackForError(new PortfolioReadError(new Error("boom")), "[t]"),
    ).toMatchObject({
      code: "brokerage_unavailable",
    })
    expect(feedbackForError("weird", "[t]")).toMatchObject({ code: "generic" })

    expect(warn).toHaveBeenCalledWith("[t] The engine request failed", {
      kind: "ai_rate_limited",
      status: null,
    })
    // Our misconfiguration is an error, a busy provider only a warning.
    expect(error).toHaveBeenCalledWith("[t] The engine request failed", {
      kind: "unauthorized",
      status: null,
    })
  })
})
