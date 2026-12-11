// @vitest-environment node
import { after } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { hasAiAccess } from "@/features/account/server"
import { verifySession } from "@/lib/auth/session"
import { createInMemoryQuota } from "@/lib/rate-limit/daily-quota"
import { createInMemoryAiTokenLog } from "@/lib/rate-limit/token-usage"
import { getAiQuota, getAiTokenLog } from "@/lib/rate-limit"

import { getRebalanceDeps } from "../dependencies"
import type { EngineAiMeta } from "../providers/engine-schemas"
import { EngineError } from "../providers/types"
import {
  answerQuestion,
  handleCheckupRun,
  handleProposalExplain,
} from "../server"

import {
  aiMeta,
  aiUsage,
  fakeEngine,
  recommendationFixture,
  testDeps,
  testUserId,
} from "./test-utils"

vi.mock("next/server", () => ({
  connection: vi.fn(async () => {}),
  after: vi.fn((task: () => Promise<void>) => task()),
}))
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }))
vi.mock("@/lib/auth/session", () => ({
  verifySession: vi.fn(),
  getCurrentUser: vi.fn(),
}))
vi.mock("@/features/account/server", () => ({ hasAiAccess: vi.fn() }))
vi.mock("@/features/brokerage/server", () => ({ readPortfolio: vi.fn() }))
vi.mock("@/lib/rate-limit", () => ({
  getAiQuota: vi.fn(),
  getAiTokenLog: vi.fn(),
}))
vi.mock("../dependencies", () => ({ getRebalanceDeps: vi.fn() }))

const session = {
  id: testUserId,
  email: "maya@example.com",
  emailLinkSignInAt: null,
}

function post(body: unknown) {
  return new Request("http://localhost/dashboard/rebalance/run", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "content-type": "application/json" },
  })
}

beforeEach(() => {
  vi.mocked(verifySession).mockResolvedValue(session)
  vi.mocked(getRebalanceDeps).mockResolvedValue(testDeps())
  vi.mocked(hasAiAccess).mockResolvedValue(true)
  vi.mocked(getAiQuota).mockReturnValue(createInMemoryQuota(50))
  vi.mocked(getAiTokenLog).mockReturnValue(createInMemoryAiTokenLog())
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("handleCheckupRun", () => {
  it("returns the check-up for the signed-in user, never cached", async () => {
    const response = await handleCheckupRun(post({ scope: "all" }))

    expect(response.status).toBe(200)
    expect(response.headers.get("Cache-Control")).toBe("private, no-store")
    const body = (await response.json()) as {
      status: string
      data: { status: string }
    }
    expect(body).toMatchObject({ status: "ok", data: { status: "ok" } })
  })

  it("refuses without a session, before reading anything", async () => {
    vi.mocked(verifySession).mockResolvedValue(null)

    const response = await handleCheckupRun(post({ scope: "all" }))

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      status: "error",
      code: "signed_out",
      retryAfterSeconds: null,
    })
    expect(getRebalanceDeps).not.toHaveBeenCalled()
  })

  it("refuses a malformed or oversized body without echoing it", async () => {
    for (const body of [
      "not json",
      { scope: "" },
      { scope: "x".repeat(5000) },
    ]) {
      const response = await handleCheckupRun(post(body))
      expect(response.status).toBe(400)
      expect(await response.text()).not.toContain("xxxx")
    }
  })

  it("says the engine is unavailable when it isn't configured", async () => {
    vi.mocked(getRebalanceDeps).mockResolvedValue(null)
    const response = await handleCheckupRun(post({ scope: "all" }))
    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toMatchObject({
      code: "engine_unavailable",
    })
  })

  it("answers 404 for an account that isn't the user's", async () => {
    const response = await handleCheckupRun(
      post({ scope: "someone-elses-account" }),
    )
    expect(response.status).toBe(404)
    await expect(response.json()).resolves.toMatchObject({
      code: "account_not_found",
    })
  })

  it("tells the client only a code when the engine fails", async () => {
    vi.mocked(getRebalanceDeps).mockResolvedValue(
      testDeps(
        undefined,
        fakeEngine({
          checkup: async () => {
            throw new EngineError("unavailable", "Engine checkup: no response")
          },
        }),
      ),
    )

    const response = await handleCheckupRun(post({ scope: "all" }))

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({
      status: "error",
      code: "engine_unavailable",
      retryAfterSeconds: null,
    })
  })
})

describe("AI requests", () => {
  it("refuses when the user hasn't turned AI on, without calling the engine", async () => {
    vi.mocked(hasAiAccess).mockResolvedValue(false)
    const deps = testDeps()
    vi.mocked(getRebalanceDeps).mockResolvedValue(deps)

    const response = await handleProposalExplain(post({ scope: "all" }))

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toMatchObject({ code: "ai_off" })
    expect(deps.engine.explain).not.toHaveBeenCalled()
  })

  it("explains in plain English unless asked otherwise", async () => {
    const deps = testDeps()
    vi.mocked(getRebalanceDeps).mockResolvedValue(deps)

    await handleProposalExplain(post({ scope: "all" }))
    await handleProposalExplain(post({ scope: "all", style: "standard" }))

    expect(vi.mocked(deps.engine.explain).mock.calls.map((c) => c[1])).toEqual([
      "simple",
      "standard",
    ])
  })

  it("refuses past the daily limit", async () => {
    vi.mocked(getAiQuota).mockReturnValue(createInMemoryQuota(0))
    const deps = testDeps()
    vi.mocked(getRebalanceDeps).mockResolvedValue(deps)

    const result = await answerQuestion(
      testUserId,
      [{ role: "user", content: "Hi" }],
      "standard",
    )

    expect(result).toEqual({
      status: "error",
      code: "quota",
      retryAfterSeconds: null,
    })
    expect(deps.engine.chat).not.toHaveBeenCalled()
  })
})

describe("AI token usage", () => {
  const ask = [{ role: "user" as const, content: "Where is my risk?" }]

  /** An engine whose AI answers used `ai`'s tokens. */
  function answeringEngine(ai: EngineAiMeta = aiMeta) {
    return fakeEngine({
      explain: async () => ({
        recommendation: recommendationFixture(),
        explanation: {
          text: "Sells TSLA. This is not investment advice.",
          checks: {
            missing_traded_tickers: [],
            unknown_tickers_mentioned: [],
            forbidden_phrases: [],
            has_disclaimer: true,
          },
          ai,
        },
      }),
      chat: async () => ({
        answer: "Mostly NVDA.",
        show: ["risk"],
        checks: { forbidden_phrases: [], unknown_tickers_mentioned: [] },
        ai,
        recommendation: recommendationFixture(),
      }),
    })
  }

  /** Waits for the work scheduled with after(). */
  async function afterResponse() {
    await Promise.all(vi.mocked(after).mock.results.map((r) => r.value))
  }

  it("records an answer's tokens after responding, and never sends them to the browser", async () => {
    const log = createInMemoryAiTokenLog()
    vi.mocked(getAiTokenLog).mockReturnValue(log)
    vi.mocked(getRebalanceDeps).mockResolvedValue(
      testDeps(undefined, answeringEngine()),
    )

    const answer = await answerQuestion(testUserId, ask, "standard")
    const response = await handleProposalExplain(post({ scope: "all" }))
    await afterResponse()

    expect(answer.status).toBe("ok")
    expect(response.status).toBe(200)
    expect(answer.status === "ok" && answer.data).not.toHaveProperty("usage")
    const body = (await response.json()) as { data: object }
    expect(body.data).not.toHaveProperty("usage")
    expect(log.rows()).toEqual([
      expect.objectContaining({
        userId: testUserId,
        ...aiUsage,
        inputTokens: 2 * aiUsage.inputTokens,
        outputTokens: 2 * aiUsage.outputTokens,
        answers: 2,
      }),
    ])
  })

  it("records nothing when the provider reported no tokens", async () => {
    const log = createInMemoryAiTokenLog()
    vi.mocked(getAiTokenLog).mockReturnValue(log)
    vi.mocked(getRebalanceDeps).mockResolvedValue(
      testDeps(
        undefined,
        answeringEngine({ ...aiMeta, input_tokens: null, output_tokens: null }),
      ),
    )

    const answer = await answerQuestion(testUserId, ask, "standard")

    expect(answer.status).toBe("ok")
    expect(after).not.toHaveBeenCalled()
    expect(log.rows()).toEqual([])
  })

  it("still answers when recording fails, and logs no user data", async () => {
    vi.mocked(getAiTokenLog).mockReturnValue({
      record: async () => {
        throw new Error("database down")
      },
    })
    vi.mocked(getRebalanceDeps).mockResolvedValue(
      testDeps(undefined, answeringEngine()),
    )

    const answer = await answerQuestion(testUserId, ask, "standard")
    await afterResponse()

    expect(answer.status).toBe("ok")
    expect(console.error).toHaveBeenCalledWith(
      "[rebalance] Couldn't record AI token usage",
      { name: "Error" },
    )
  })

  it("records nothing for a request refused before the AI", async () => {
    const log = createInMemoryAiTokenLog()
    vi.mocked(getAiTokenLog).mockReturnValue(log)
    vi.mocked(getRebalanceDeps).mockResolvedValue(
      testDeps(undefined, answeringEngine()),
    )

    vi.mocked(hasAiAccess).mockResolvedValue(false)
    await answerQuestion(testUserId, ask, "standard")
    vi.mocked(hasAiAccess).mockResolvedValue(true)
    vi.mocked(getAiQuota).mockReturnValue(createInMemoryQuota(0))
    await answerQuestion(testUserId, ask, "standard")

    expect(after).not.toHaveBeenCalled()
    expect(log.rows()).toEqual([])
  })
})
