// @vitest-environment node
import { after } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { verifySession } from "@/lib/auth/session"

import { getBrokerageDeps } from "../dependencies"
import { BrokerageProviderError } from "../providers/types"
import { handleBrokerageStatus, handleSnapTradeWebhook } from "../server"
import { startConnection } from "../service"
import {
  createFakeProvider,
  createTestDeps,
  testUserId,
  testWebhookEvent,
} from "./test-utils"

vi.mock("next/server", () => ({
  after: vi.fn((task: () => Promise<void>) => task()),
  connection: vi.fn(async () => {}),
}))
vi.mock("@/lib/auth/session", () => ({
  verifySession: vi.fn(),
  getCurrentUser: vi.fn(),
}))
vi.mock("../dependencies", () => ({ getBrokerageDeps: vi.fn() }))

const session = {
  id: testUserId,
  email: "maya@example.com",
  emailLinkSignInAt: null,
}

function webhook(body = '{"eventType":"CONNECTION_ADDED"}', headers = {}) {
  return new Request("http://localhost/api/webhooks/snaptrade", {
    method: "POST",
    body,
    headers: {
      "content-type": "application/json",
      signature: "sig",
      ...headers,
    },
  })
}

/**
 * Deps where testUserId already connected (so webhooks find them), and the
 * provider reads every webhook as a fresh CONNECTION_ADDED: the handler uses
 * the real clock, and a stale event is dropped on purpose.
 */
async function connectedDeps(
  overrides: Parameters<typeof createTestDeps>[0] = {},
) {
  const deps = createTestDeps({
    provider: createFakeProvider({
      parseWebhook: vi.fn(() => ({
        ...testWebhookEvent,
        occurredAt: new Date().toISOString(),
      })),
    }),
    ...overrides,
  })
  await startConnection(
    { userId: testUserId, agreedToTerms: true, redirectUrl: "http://x.test" },
    deps,
  )
  vi.mocked(getBrokerageDeps).mockReturnValue(deps)
  return deps
}

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  vi.resetAllMocks()
  vi.restoreAllMocks()
})

describe("handleSnapTradeWebhook", () => {
  it("is unavailable when brokerage connections are off, so SnapTrade retries", async () => {
    vi.mocked(getBrokerageDeps).mockReturnValue(null)

    expect((await handleSnapTradeWebhook(webhook())).status).toBe(503)
  })

  it("refuses an oversized body before reading it", async () => {
    await connectedDeps()

    const response = await handleSnapTradeWebhook(
      webhook("{}", { "content-length": String(1024 * 1024) }),
    )
    expect(response.status).toBe(413)
  })

  it("refuses a bad signature and stores nothing", async () => {
    const deps = await connectedDeps({
      provider: createFakeProvider({
        parseWebhook: vi.fn(() => {
          throw new BrokerageProviderError("unauthorized", "bad signature")
        }),
      }),
    })

    const response = await handleSnapTradeWebhook(webhook())

    expect(response.status).toBe(401)
    expect(deps.repository.storedEvents).toEqual([])
  })

  it("refuses an unreadable payload", async () => {
    await connectedDeps({
      provider: createFakeProvider({
        parseWebhook: vi.fn(() => {
          throw new BrokerageProviderError("rejected", "not JSON")
        }),
      }),
    })

    expect((await handleSnapTradeWebhook(webhook())).status).toBe(400)
  })

  it("stores a verified event, answers 200 and prunes old ones afterwards", async () => {
    const deps = await connectedDeps()

    const response = await handleSnapTradeWebhook(webhook())

    expect(response.status).toBe(200)
    expect(response.headers.get("cache-control")).toBe("private, no-store")
    expect(deps.repository.storedEvents).toEqual([
      expect.objectContaining({ webhookId: testWebhookEvent.webhookId }),
    ])
    expect(after).toHaveBeenCalledTimes(1)
  })

  it("acknowledges a retry without storing it twice", async () => {
    const deps = await connectedDeps()
    await handleSnapTradeWebhook(webhook())

    const response = await handleSnapTradeWebhook(webhook())

    expect(response.status).toBe(200)
    expect(deps.repository.storedEvents).toHaveLength(1)
  })

  it("answers 500 when it can't store the event, so SnapTrade retries", async () => {
    const deps = await connectedDeps()
    vi.spyOn(deps.repository, "insertEvent").mockRejectedValue(
      new Error("Failed to store a brokerage event: connection refused"),
    )

    const response = await handleSnapTradeWebhook(webhook())

    expect(response.status).toBe(500)
    expect(console.error).toHaveBeenCalledWith(
      "[brokerage] Couldn't store a webhook event",
      expect.objectContaining({ eventType: "CONNECTION_ADDED" }),
    )
  })
})

describe("handleBrokerageStatus", () => {
  it("needs a session", async () => {
    vi.mocked(verifySession).mockResolvedValue(null)

    expect((await handleBrokerageStatus()).status).toBe(401)
    expect(getBrokerageDeps).not.toHaveBeenCalled()
  })

  it("returns the signed-in user's latest event marker, never cached", async () => {
    vi.mocked(verifySession).mockResolvedValue(session)
    await connectedDeps()

    const before = await handleBrokerageStatus()
    expect(await before.json()).toEqual({ version: null })
    expect(before.headers.get("cache-control")).toBe("private, no-store")

    await handleSnapTradeWebhook(webhook())
    const afterEvent = await handleBrokerageStatus()
    expect(await afterEvent.json()).toEqual({ version: expect.any(String) })
  })
})
