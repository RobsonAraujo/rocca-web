import { describe, expect, it, vi } from "vitest"

import { PortfolioReadError } from "../errors"
import type { EngineAiMeta } from "../providers/engine-schemas"
import { EngineError, type PortfolioEngine } from "../providers/types"
import {
  answerFor,
  DEFAULT_PLAN,
  explainFor,
  planFor,
  proposeFor,
  savePlan,
} from "../service"

import {
  account,
  aiMeta,
  aiUsage,
  fakeEngine,
  portfolio,
  recommendationFixture,
  testDeps,
  testUserId,
} from "./test-utils"

describe("proposeFor", () => {
  it("runs the engine on the user's plan and returns a proposal", async () => {
    const deps = testDeps()
    await savePlan(
      testUserId,
      { ...DEFAULT_PLAN, riskProfile: "conservative" },
      deps,
    )

    const result = await proposeFor(testUserId, "all", deps)

    expect(result.status).toBe("ok")
    const [input] = deps.engine.propose.mock.calls[0] ?? []
    expect(input?.preferences.risk_profile).toBe("conservative")
  })

  it("says so when no brokerage is connected or connections are off", async () => {
    await expect(
      proposeFor(testUserId, "all", testDeps({ status: "not_connected" })),
    ).resolves.toEqual({
      status: "not_connected",
    })
    await expect(
      proposeFor(testUserId, "all", testDeps({ status: "unavailable" })),
    ).resolves.toEqual({
      status: "brokerage_unavailable",
    })
  })

  it("refuses an account that isn't in the user's own portfolio", async () => {
    const deps = testDeps({
      status: "ok",
      portfolio: portfolio([account({ id: "mine" })]),
    })

    await expect(proposeFor(testUserId, "not-mine", deps)).resolves.toEqual({
      status: "account_not_found",
    })
    expect(deps.engine.propose).not.toHaveBeenCalled()
  })

  it("wraps a failed portfolio read, and lets engine errors through", async () => {
    const failing = testDeps(async () => {
      throw new Error("SnapTrade listAccounts failed with HTTP 500")
    })
    await expect(proposeFor(testUserId, "all", failing)).rejects.toBeInstanceOf(
      PortfolioReadError,
    )

    const engine = fakeEngine({
      propose: async () => {
        throw new EngineError(
          "prices_missing",
          "Engine propose failed with HTTP 409",
        )
      },
    })
    await expect(
      proposeFor(testUserId, "all", testDeps(undefined, engine)),
    ).rejects.toMatchObject({ kind: "prices_missing" })
  })
})

describe("explainFor", () => {
  function engineWith(
    checks: Partial<{
      missing_traded_tickers: string[]
      forbidden_phrases: string[]
      has_disclaimer: boolean
    }>,
    { ai = aiMeta, status = "ok" }: { ai?: EngineAiMeta; status?: string } = {},
  ) {
    return fakeEngine({
      explain: async () => ({
        recommendation: { ...recommendationFixture(), status },
        explanation: {
          text: "  **Summary.** This is not investment advice.  ",
          checks: {
            missing_traded_tickers: [],
            unknown_tickers_mentioned: ["SELL"],
            forbidden_phrases: [],
            has_disclaimer: true,
            ...checks,
          },
          ai,
        },
      }),
    })
  }

  it("returns the text only when the engine's checks pass", async () => {
    const ok = await explainFor(
      testUserId,
      "all",
      "simple",
      testDeps(undefined, engineWith({})),
    )
    expect(ok).toEqual({
      status: "ok",
      text: "**Summary.** This is not investment advice.",
      ai: { tier: "free", waitedSeconds: 12, elapsedSeconds: 15 },
      usage: aiUsage,
    })

    for (const checks of [
      { missing_traded_tickers: ["VOO"] },
      { forbidden_phrases: ["guaranteed"] },
      { has_disclaimer: false },
    ]) {
      const flagged = await explainFor(
        testUserId,
        "all",
        "standard",
        testDeps(undefined, engineWith(checks)),
      )
      expect(flagged).toMatchObject({ status: "ok", text: null })
    }
  })

  it("keeps the tokens of an answer about missing data, which still used them", async () => {
    const result = await explainFor(
      testUserId,
      "all",
      "standard",
      testDeps(undefined, engineWith({}, { status: "insufficient_data" })),
    )
    expect(result).toEqual({ status: "insufficient_data", usage: aiUsage })
  })

  it("has no usage when the provider reported no tokens", async () => {
    const unreported = { ...aiMeta, input_tokens: null, output_tokens: null }
    const result = await explainFor(
      testUserId,
      "all",
      "standard",
      testDeps(undefined, engineWith({}, { ai: unreported })),
    )
    expect(result).toMatchObject({ status: "ok", usage: null })

    const partial = await explainFor(
      testUserId,
      "all",
      "standard",
      testDeps(
        undefined,
        engineWith({}, { ai: { ...aiMeta, input_tokens: null } }),
      ),
    )
    expect(partial).toMatchObject({
      usage: { ...aiUsage, inputTokens: 0, outputTokens: 187 },
    })
  })
})

describe("answerFor", () => {
  function engineAnswering(
    answer: string,
    forbidden: string[],
    show = ["risk", "trades"] as const,
  ) {
    return fakeEngine({
      chat: vi.fn<PortfolioEngine["chat"]>(async () => ({
        answer,
        show: [...show],
        checks: { forbidden_phrases: forbidden, unknown_tickers_mentioned: [] },
        ai: aiMeta,
        recommendation: recommendationFixture(),
      })),
    })
  }

  it("answers about the whole portfolio, with the engine's proposal for the charts", async () => {
    const engine = engineAnswering("Your swing is **30%**.", [])
    const result = await answerFor(
      testUserId,
      [{ role: "user", content: "How risky is my portfolio?" }],
      "standard",
      testDeps(undefined, engine),
    )

    expect(result).toMatchObject({
      status: "ok",
      answer: "Your swing is **30%**.",
      show: ["risk", "trades"],
      usage: aiUsage,
    })
    expect(result.status === "ok" && result.proposal?.trades).toHaveLength(5)
    expect(engine.chat.mock.calls[0]?.[2]).toEqual({
      style: "standard",
      portfolioLabel: "All accounts",
    })
  })

  it("hides wording the engine flagged, but keeps the numbers", async () => {
    const result = await answerFor(
      testUserId,
      [{ role: "user", content: "Will it go up?" }],
      "standard",
      testDeps(
        undefined,
        engineAnswering("NVDA is guaranteed to rise", ["guaranteed"]),
      ),
    )
    expect(result).toMatchObject({ status: "ok", answer: null })
    expect(result.status === "ok" && result.proposal).not.toBeNull()
  })

  it("never asks the engine without a connected portfolio", async () => {
    const engine = engineAnswering("x", [])
    const result = await answerFor(
      testUserId,
      [{ role: "user", content: "Hi" }],
      "standard",
      testDeps({ status: "not_connected" }, engine),
    )
    expect(result).toEqual({ status: "not_connected" })
    expect(engine.chat).not.toHaveBeenCalled()
  })
})

describe("planFor", () => {
  it("falls back to the defaults until the user saves a plan", async () => {
    const deps = testDeps()
    await expect(planFor(testUserId, deps)).resolves.toEqual(DEFAULT_PLAN)
    const saved = await savePlan(
      testUserId,
      { ...DEFAULT_PLAN, locked: ["AAPL"] },
      deps,
    )
    expect(saved.updatedAt).toBe("2026-12-10T12:00:00.000Z")
    await expect(planFor(testUserId, deps)).resolves.toMatchObject({
      locked: ["AAPL"],
    })
  })
})
