// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { hasAiAccess } from "@/features/account/server"
import { verifySession } from "@/lib/auth/session"
import { createInMemoryQuota } from "@/lib/rate-limit/daily-quota"
import { getAiQuota } from "@/lib/rate-limit"

import { getRebalanceDeps } from "../dependencies"
import {
  answerQuestion,
  handleProposalExplain,
  handleProposalRun,
} from "../server"

import { testDeps, testUserId } from "./test-utils"

vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }))
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }))
vi.mock("@/lib/auth/session", () => ({
  verifySession: vi.fn(),
  getCurrentUser: vi.fn(),
}))
vi.mock("@/features/account/server", () => ({ hasAiAccess: vi.fn() }))
vi.mock("@/features/brokerage/server", () => ({ readPortfolio: vi.fn() }))
vi.mock("@/lib/rate-limit", () => ({ getAiQuota: vi.fn() }))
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
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("handleProposalRun", () => {
  it("returns a proposal for the signed-in user, never cached", async () => {
    const response = await handleProposalRun(post({ scope: "all" }))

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

    const response = await handleProposalRun(post({ scope: "all" }))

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
      const response = await handleProposalRun(post(body))
      expect(response.status).toBe(400)
      expect(await response.text()).not.toContain("xxxx")
    }
  })

  it("says the engine is unavailable when it isn't configured", async () => {
    vi.mocked(getRebalanceDeps).mockResolvedValue(null)
    const response = await handleProposalRun(post({ scope: "all" }))
    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toMatchObject({
      code: "engine_unavailable",
    })
  })

  it("answers 404 for an account that isn't the user's", async () => {
    const response = await handleProposalRun(
      post({ scope: "someone-elses-account" }),
    )
    expect(response.status).toBe(404)
    await expect(response.json()).resolves.toMatchObject({
      code: "account_not_found",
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
