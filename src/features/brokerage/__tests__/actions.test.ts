import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { refresh } from "next/cache"

import { verifySession } from "@/lib/auth/session"

import {
  disconnectBrokerageAction,
  startBrokerageConnectionAction,
} from "../actions"
import { brokerageContent as copy } from "../content"
import { getBrokerageDeps } from "../dependencies"
import { BrokerageProviderError } from "../providers/types"
import {
  createFakeProvider,
  createTestDeps,
  portalUrl,
  testConnectionId,
  testUserId,
} from "./test-utils"
import { initialConnectFormState, initialDisconnectFormState } from "../types"

// redirect() works by throwing; the fake does the same so code after it never runs.
const { RedirectSignal } = vi.hoisted(() => ({
  RedirectSignal: class RedirectSignal extends Error {
    constructor(readonly url: string) {
      super(`redirect ${url}`)
    }
  },
}))

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new RedirectSignal(url)
  }),
}))
vi.mock("next/cache", () => ({ refresh: vi.fn() }))
vi.mock("@/lib/auth/session", () => ({ verifySession: vi.fn() }))
vi.mock("../dependencies", () => ({ getBrokerageDeps: vi.fn() }))

const session = {
  id: testUserId,
  email: "maya@example.com",
  emailLinkSignInAt: null,
}

function formData(fields: Record<string, string> = {}) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

function submit(fields?: Record<string, string>) {
  return startBrokerageConnectionAction(
    initialConnectFormState,
    formData(fields),
  )
}

async function redirectOf(run: () => Promise<unknown>) {
  try {
    await run()
  } catch (error) {
    if (error instanceof RedirectSignal) return error.url
    throw error
  }
  throw new Error("Expected a redirect")
}

beforeEach(() => {
  vi.mocked(verifySession).mockResolvedValue(session)
})

afterEach(() => {
  vi.resetAllMocks()
  vi.restoreAllMocks()
})

describe("startBrokerageConnectionAction", () => {
  it("refuses a signed-out request without touching the provider", async () => {
    vi.mocked(verifySession).mockResolvedValue(null)

    await expect(submit({ agree: "on" })).resolves.toEqual({
      status: "error",
      message: copy.errors.signedOut,
    })
    expect(getBrokerageDeps).not.toHaveBeenCalled()
  })

  it("refuses a malformed connection id", async () => {
    await expect(
      submit({ agree: "on", reconnect: "not-a-uuid" }),
    ).resolves.toEqual({ status: "error", message: copy.errors.invalid })
    expect(getBrokerageDeps).not.toHaveBeenCalled()
  })

  it("says so when brokerage connections are off", async () => {
    vi.mocked(getBrokerageDeps).mockReturnValue(null)

    await expect(submit({ agree: "on" })).resolves.toEqual({
      status: "error",
      message: copy.errors.unavailable,
    })
  })

  it("asks for consent when the box wasn't ticked", async () => {
    const deps = createTestDeps()
    vi.mocked(getBrokerageDeps).mockReturnValue(deps)

    await expect(submit()).resolves.toEqual({
      status: "error",
      message: copy.errors.consentRequired,
    })
    expect(deps.repository.recordedConsents).toEqual([])
  })

  it("records consent for the signed-in user and redirects to the portal", async () => {
    const deps = createTestDeps()
    vi.mocked(getBrokerageDeps).mockReturnValue(deps)

    await expect(redirectOf(() => submit({ agree: "on" }))).resolves.toBe(
      portalUrl,
    )
    expect(deps.repository.recordedConsents).toEqual([
      expect.objectContaining({ userId: testUserId }),
    ])
    expect(deps.provider.createConnectionLink).toHaveBeenCalledWith(
      expect.anything(),
      {
        redirectUrl: "http://localhost:3000/dashboard/brokerages/callback",
        reconnectConnectionId: undefined,
      },
    )
  })

  it("refuses to repair a connection that isn't the user's", async () => {
    vi.mocked(getBrokerageDeps).mockReturnValue(createTestDeps())

    await expect(
      submit({
        agree: "on",
        reconnect: "7e6d5c4b-3a29-4180-9f7e-6d5c4b3a2918",
      }),
    ).resolves.toEqual({ status: "error", message: copy.errors.notFound })
  })

  it("hides provider failures behind a generic message and logs no secret", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {})
    vi.mocked(getBrokerageDeps).mockReturnValue(
      createTestDeps({
        provider: createFakeProvider({
          registerUser: vi.fn(async () => {
            throw new BrokerageProviderError("unavailable", "down", {
              status: 503,
              cause: "https://api.snaptrade.com/x?userSecret=very-secret",
            })
          }),
        }),
      }),
    )

    await expect(submit({ agree: "on" })).resolves.toEqual({
      status: "error",
      message: copy.errors.generic,
    })
    expect(logged).toHaveBeenCalledWith(
      "[brokerage] Couldn't start a connection",
      { kind: "unavailable", status: 503, code: null, requestId: null },
    )
    expect(JSON.stringify(logged.mock.calls)).not.toContain("very-secret")
  })
})

describe("disconnectBrokerageAction", () => {
  function disconnect(connectionId: string) {
    return disconnectBrokerageAction(
      initialDisconnectFormState,
      formData({ connectionId }),
    )
  }

  /** Deps where the user already connected once (so a credential exists). */
  async function connectedDeps(
    overrides: Parameters<typeof createTestDeps>[0] = {},
  ) {
    const deps = createTestDeps(overrides)
    vi.mocked(getBrokerageDeps).mockReturnValue(deps)
    await redirectOf(() => submit({ agree: "on" }))
    return deps
  }

  it("refuses a signed-out request", async () => {
    vi.mocked(verifySession).mockResolvedValue(null)

    await expect(disconnect(testConnectionId)).resolves.toEqual({
      status: "error",
      message: copy.errors.signedOut,
    })
    expect(getBrokerageDeps).not.toHaveBeenCalled()
  })

  it("refuses a malformed connection id", async () => {
    await expect(disconnect("../authorizations")).resolves.toEqual({
      status: "error",
      message: copy.errors.invalid,
    })
  })

  it("removes the user's connection, refreshes the page and says what to wait for", async () => {
    const deps = await connectedDeps()
    await deps.repository.insertEvent({
      webhookId: "earlier",
      provider: "snaptrade",
      eventType: "ACCOUNT_HOLDINGS_UPDATED",
      userId: testUserId,
      connectionId: testConnectionId,
      accountId: null,
      occurredAt: "2026-11-29T09:00:00.000Z",
    })
    const before = await deps.repository.latestEventReceivedAt(
      testUserId,
      "snaptrade",
    )

    await expect(disconnect(testConnectionId)).resolves.toEqual({
      status: "disconnected",
      since: before,
    })
    expect(deps.provider.removeConnection).toHaveBeenCalledWith(
      expect.anything(),
      testConnectionId,
    )
    expect(refresh).toHaveBeenCalled()
  })

  it("refuses to remove a connection that isn't the user's", async () => {
    const deps = await connectedDeps()

    await expect(
      disconnect("7e6d5c4b-3a29-4180-9f7e-6d5c4b3a2918"),
    ).resolves.toEqual({ status: "error", message: copy.errors.notFound })
    expect(deps.provider.removeConnection).not.toHaveBeenCalled()
    expect(refresh).not.toHaveBeenCalled()
  })

  it("hides provider failures behind a generic message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    await connectedDeps({
      provider: createFakeProvider({
        removeConnection: vi.fn(async () => {
          throw new BrokerageProviderError("unavailable", "down")
        }),
      }),
    })

    await expect(disconnect(testConnectionId)).resolves.toEqual({
      status: "error",
      message: copy.errors.generic,
    })
    expect(refresh).not.toHaveBeenCalled()
  })
})
