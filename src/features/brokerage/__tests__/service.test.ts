import { afterEach, describe, expect, it, vi } from "vitest"

import { PROVIDER_TERMS } from "../constants"
import { BrokerageProviderError } from "../providers/types"
import {
  disconnect,
  getEventsVersion,
  getPortfolio,
  hasAcceptedCurrentTerms,
  pruneOldEvents,
  recordWebhookEvent,
  startConnection,
  WEBHOOK_MAX_AGE_MS,
} from "../service"
import {
  createFakeProvider,
  createTestDeps,
  portalUrl,
  testAccount,
  testConnection,
  testConnectionId,
  testHoldings,
  testUserId,
  testWebhookEvent,
} from "./test-utils"

const redirectUrl = "http://localhost:3000/dashboard/brokerages/callback"
const otherConnectionId = "7e6d5c4b-3a29-4180-9f7e-6d5c4b3a2918"

function connectInput(
  overrides: Partial<Parameters<typeof startConnection>[0]> = {},
) {
  return { userId: testUserId, agreedToTerms: true, redirectUrl, ...overrides }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("startConnection", () => {
  it("requires agreeing to the terms the first time, and registers nothing", async () => {
    const deps = createTestDeps()

    await expect(
      startConnection(connectInput({ agreedToTerms: false }), deps),
    ).resolves.toEqual({ status: "consent_required" })
    expect(deps.repository.recordedConsents).toEqual([])
    expect(deps.provider.registerUser).not.toHaveBeenCalled()
  })

  it("records the acceptance, registers the user and returns the portal link", async () => {
    const deps = createTestDeps()

    await expect(startConnection(connectInput(), deps)).resolves.toEqual({
      status: "redirect",
      url: portalUrl,
    })
    expect(deps.repository.recordedConsents).toEqual([
      {
        userId: testUserId,
        provider: "snaptrade",
        termsVersion: PROVIDER_TERMS.snaptrade.version,
      },
    ])
    expect(deps.provider.registerUser).toHaveBeenCalledWith("provider-user-1")
    expect(deps.provider.createConnectionLink).toHaveBeenCalledWith(
      {
        providerUserId: "provider-user-1",
        secret: "secret-for-provider-user-1",
      },
      { redirectUrl, reconnectConnectionId: undefined },
    )
  })

  it("stores the provider's secret encrypted, never in plain text", async () => {
    const deps = createTestDeps()
    await startConnection(connectInput(), deps)

    const stored = await deps.repository.findCredential(testUserId, "snaptrade")
    expect(stored?.providerUserId).toBe("provider-user-1")
    expect(stored?.encryptedSecret).not.toContain("secret-for")
  })

  it("reuses the same provider user and doesn't ask for consent again", async () => {
    const deps = createTestDeps()
    await startConnection(connectInput(), deps)

    await expect(
      startConnection(connectInput({ agreedToTerms: false }), deps),
    ).resolves.toEqual({ status: "redirect", url: portalUrl })
    expect(deps.provider.registerUser).toHaveBeenCalledTimes(1)
    expect(deps.repository.recordedConsents).toHaveLength(1)
    await expect(hasAcceptedCurrentTerms(testUserId, deps)).resolves.toBe(true)
  })

  it("asks again when the user only accepted an older version of the terms", async () => {
    const deps = createTestDeps()
    await deps.repository.recordConsent({
      userId: testUserId,
      provider: "snaptrade",
      termsVersion: "2020-01-01",
    })

    await expect(
      startConnection(connectInput({ agreedToTerms: false }), deps),
    ).resolves.toEqual({ status: "consent_required" })
  })

  it("keeps one provider user when two connects race, and deletes the other", async () => {
    const deps = createTestDeps()

    const [first, second] = await Promise.all([
      startConnection(connectInput(), deps),
      startConnection(connectInput(), deps),
    ])

    expect(first).toEqual({ status: "redirect", url: portalUrl })
    expect(second).toEqual({ status: "redirect", url: portalUrl })
    expect(deps.provider.registerUser).toHaveBeenCalledTimes(2)
    expect(deps.provider.deleteUser).toHaveBeenCalledExactlyOnceWith(
      "provider-user-2",
    )
    for (const [user] of vi.mocked(deps.provider.createConnectionLink).mock
      .calls) {
      expect(user.providerUserId).toBe("provider-user-1")
    }
  })

  it("still connects when deleting the orphaned user fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const deps = createTestDeps({
      provider: createFakeProvider({
        deleteUser: vi.fn(async () => {
          throw new BrokerageProviderError("unavailable", "down")
        }),
      }),
    })

    const results = await Promise.all([
      startConnection(connectInput(), deps),
      startConnection(connectInput(), deps),
    ])

    expect(results.every((result) => result.status === "redirect")).toBe(true)
    expect(warn).toHaveBeenCalledWith(
      "[brokerage] Couldn't delete an orphaned provider user",
      expect.objectContaining({ providerUserId: "provider-user-2" }),
    )
  })

  it("repairs a connection that belongs to the user", async () => {
    const deps = createTestDeps()

    await startConnection(
      connectInput({ reconnectConnectionId: testConnectionId }),
      deps,
    )

    expect(deps.provider.createConnectionLink).toHaveBeenCalledWith(
      expect.anything(),
      { redirectUrl, reconnectConnectionId: testConnectionId },
    )
  })

  it("refuses to repair someone else's connection", async () => {
    const deps = createTestDeps()

    await expect(
      startConnection(
        connectInput({ reconnectConnectionId: otherConnectionId }),
        deps,
      ),
    ).resolves.toEqual({ status: "not_found" })
    expect(deps.provider.createConnectionLink).not.toHaveBeenCalled()
  })

  it("lets provider errors through to the caller", async () => {
    const deps = createTestDeps({
      provider: createFakeProvider({
        registerUser: vi.fn(async () => {
          throw new BrokerageProviderError("rate_limited", "slow down")
        }),
      }),
    })

    await expect(startConnection(connectInput(), deps)).rejects.toMatchObject({
      kind: "rate_limited",
    })
    await expect(
      deps.repository.findCredential(testUserId, "snaptrade"),
    ).resolves.toBeNull()
  })
})

describe("getPortfolio", () => {
  it("is not connected before the user ever connects", async () => {
    const deps = createTestDeps()

    await expect(getPortfolio(testUserId, deps)).resolves.toEqual({
      status: "not_connected",
    })
    expect(deps.provider.listConnections).not.toHaveBeenCalled()
  })

  it("is not connected once every connection is gone", async () => {
    const deps = createTestDeps({
      provider: createFakeProvider({ listConnections: vi.fn(async () => []) }),
    })
    await startConnection(connectInput(), deps)

    await expect(getPortfolio(testUserId, deps)).resolves.toEqual({
      status: "not_connected",
    })
  })

  it("returns connections and accounts with their holdings", async () => {
    const deps = createTestDeps()
    await startConnection(connectInput(), deps)

    await expect(getPortfolio(testUserId, deps)).resolves.toEqual({
      status: "ok",
      portfolio: {
        connections: [testConnection],
        accounts: [{ ...testAccount, holdings: testHoldings }],
      },
    })
    expect(deps.provider.getAccountHoldings).toHaveBeenCalledWith(
      {
        providerUserId: "provider-user-1",
        secret: "secret-for-provider-user-1",
      },
      testAccount.id,
    )
  })

  it("keeps the other accounts when one account's holdings fail", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const second = { ...testAccount, id: "second-account" }
    const deps = createTestDeps({
      provider: createFakeProvider({
        listAccounts: vi.fn(async () => [testAccount, second]),
        getAccountHoldings: vi.fn(async (_user, accountId: string) => {
          if (accountId === second.id) {
            throw new BrokerageProviderError("unavailable", "busy", {
              status: 503,
              requestId: "req-1",
            })
          }
          return testHoldings
        }),
      }),
    })
    await startConnection(connectInput(), deps)

    const result = await getPortfolio(testUserId, deps)

    expect(result.status === "ok" && result.portfolio.accounts).toEqual([
      { ...testAccount, holdings: testHoldings },
      { ...second, holdings: null },
    ])
    expect(warn).toHaveBeenCalledWith(
      "[brokerage] Couldn't load an account's holdings",
      { kind: "unavailable", status: 503, code: null, requestId: "req-1" },
    )
  })

  it("refuses a credential copied from another user", async () => {
    const deps = createTestDeps()
    await startConnection(connectInput(), deps)
    const stolen = await deps.repository.findCredential(testUserId, "snaptrade")
    if (!stolen) throw new Error("Expected a stored credential")
    await deps.repository.insertCredentialIfAbsent({
      ...stolen,
      userId: "attacker",
    })

    await expect(getPortfolio("attacker", deps)).rejects.toThrow(
      "Failed to decrypt secret",
    )
  })
})

describe("disconnect", () => {
  it("removes one of the user's connections", async () => {
    const deps = createTestDeps()
    await startConnection(connectInput(), deps)

    await expect(disconnect(testUserId, testConnectionId, deps)).resolves.toBe(
      "disconnected",
    )
    expect(deps.provider.removeConnection).toHaveBeenCalledWith(
      expect.objectContaining({ providerUserId: "provider-user-1" }),
      testConnectionId,
    )
  })

  it("refuses to remove someone else's connection", async () => {
    const deps = createTestDeps()
    await startConnection(connectInput(), deps)

    await expect(disconnect(testUserId, otherConnectionId, deps)).resolves.toBe(
      "not_found",
    )
    expect(deps.provider.removeConnection).not.toHaveBeenCalled()
  })

  it("has nothing to remove for a user who never connected", async () => {
    const deps = createTestDeps()

    await expect(disconnect(testUserId, testConnectionId, deps)).resolves.toBe(
      "not_found",
    )
    expect(deps.provider.listConnections).not.toHaveBeenCalled()
  })
})

describe("recordWebhookEvent", () => {
  const now = new Date("2026-11-29T10:05:00.000Z")

  /** Deps where testUserId is "provider-user-1" at SnapTrade. */
  async function depsWithUser() {
    const deps = createTestDeps()
    await startConnection(connectInput(), deps)
    return deps
  }

  it("stores an event for one of our users, with ids only", async () => {
    const deps = await depsWithUser()

    await expect(
      recordWebhookEvent(testWebhookEvent, deps, now),
    ).resolves.toEqual({ status: "recorded", userId: testUserId })
    expect(deps.repository.storedEvents).toEqual([
      expect.objectContaining({
        webhookId: testWebhookEvent.webhookId,
        eventType: "CONNECTION_ADDED",
        userId: testUserId,
        connectionId: testConnectionId,
        accountId: null,
      }),
    ])
  })

  it("treats a retry of the same webhook as a duplicate", async () => {
    const deps = await depsWithUser()
    await recordWebhookEvent(testWebhookEvent, deps, now)

    await expect(
      recordWebhookEvent(testWebhookEvent, deps, now),
    ).resolves.toEqual({ status: "duplicate" })
    expect(deps.repository.storedEvents).toHaveLength(1)
  })

  it("drops events for users that aren't ours", async () => {
    const deps = await depsWithUser()

    await expect(
      recordWebhookEvent(
        { ...testWebhookEvent, providerUserId: "someone-else" },
        deps,
        now,
      ),
    ).resolves.toEqual({ status: "ignored" })
    await expect(
      recordWebhookEvent(
        { ...testWebhookEvent, providerUserId: null },
        deps,
        now,
      ),
    ).resolves.toEqual({ status: "ignored" })
    expect(deps.repository.storedEvents).toEqual([])
  })

  it("drops events that don't change the dashboard", async () => {
    const deps = await depsWithUser()

    await expect(
      recordWebhookEvent(
        { ...testWebhookEvent, affectsPortfolio: false },
        deps,
        now,
      ),
    ).resolves.toEqual({ status: "ignored" })
  })

  it("drops events older than a day or from the future", async () => {
    const deps = await depsWithUser()
    const at = (offsetMs: number) =>
      new Date(now.getTime() + offsetMs).toISOString()

    for (const occurredAt of [
      at(-WEBHOOK_MAX_AGE_MS - 1000),
      at(10 * 60 * 1000),
    ]) {
      await expect(
        recordWebhookEvent({ ...testWebhookEvent, occurredAt }, deps, now),
      ).resolves.toEqual({ status: "ignored" })
    }
    // A retry a few hours later is still accepted.
    await expect(
      recordWebhookEvent(
        { ...testWebhookEvent, occurredAt: at(-3 * 60 * 60 * 1000) },
        deps,
        now,
      ),
    ).resolves.toEqual({ status: "recorded", userId: testUserId })
  })
})

describe("events version", () => {
  it("is null until the first event, then the latest arrival", async () => {
    let clock = new Date("2026-11-29T10:00:00.000Z")
    const deps = createTestDeps({}, () => clock)
    await startConnection(connectInput(), deps)

    await expect(getEventsVersion(testUserId, deps)).resolves.toBeNull()

    await recordWebhookEvent(testWebhookEvent, deps, clock)
    await expect(getEventsVersion(testUserId, deps)).resolves.toBe(
      "2026-11-29T10:00:00.000Z",
    )

    clock = new Date("2026-11-29T10:01:00.000Z")
    await recordWebhookEvent(
      { ...testWebhookEvent, webhookId: "second" },
      deps,
      clock,
    )
    await expect(getEventsVersion(testUserId, deps)).resolves.toBe(
      "2026-11-29T10:01:00.000Z",
    )
  })

  it("prunes events older than a week", async () => {
    let clock = new Date("2026-11-01T10:00:00.000Z")
    const deps = createTestDeps({}, () => clock)
    await startConnection(connectInput(), deps)
    await recordWebhookEvent(
      { ...testWebhookEvent, occurredAt: clock.toISOString() },
      deps,
      clock,
    )

    clock = new Date("2026-11-29T10:00:00.000Z")
    await recordWebhookEvent(
      {
        ...testWebhookEvent,
        webhookId: "recent",
        occurredAt: clock.toISOString(),
      },
      deps,
      clock,
    )
    await pruneOldEvents(testUserId, deps, clock)

    expect(
      deps.repository.storedEvents.map(({ webhookId }) => webhookId),
    ).toEqual(["recent"])
  })
})
