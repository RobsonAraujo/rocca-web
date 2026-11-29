import type { SupabaseClient } from "@supabase/supabase-js"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import {
  assertLocalSupabase,
  createAdminClient,
  createPublishableClient,
  createRunId,
  isLocalSupabase,
} from "@test/integration/local-supabase"

import {
  CONSENTS_TABLE,
  EVENTS_TABLE,
  CREDENTIALS_TABLE,
  SupabaseBrokerageRepository,
} from "../supabase"

/**
 * Runs against the LOCAL Supabase. Checks what unit tests can't: the
 * constraints, that only the server (secret key) reaches the tables, that it
 * can only read and append, and that rows go away with the user.
 */

const runId = createRunId()
const password = `it-${runId}-Pa55word`
const createdUserIds: string[] = []
const TABLES = [CREDENTIALS_TABLE, CONSENTS_TABLE]

async function createUser(label: string) {
  const { data, error } = await createAdminClient().auth.admin.createUser({
    email: `it-${runId}-${label}@example.com`,
    password,
    email_confirm: true,
  })
  if (error || !data.user) throw error ?? new Error("No user created")
  createdUserIds.push(data.user.id)
  return { id: data.user.id, email: data.user.email ?? "" }
}

async function signedInClient(email: string): Promise<SupabaseClient> {
  const client = createPublishableClient()
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  return client
}

function credentialFor(userId: string, suffix = "a") {
  return {
    userId,
    provider: "snaptrade" as const,
    providerUserId: `it-${runId}-${userId}-${suffix}`,
    encryptedSecret: `v1.iv-${suffix}.ciphertext.tag`,
  }
}

// File-level so it also cleans up users made by the second describe.
afterAll(async () => {
  if (!isLocalSupabase()) return
  const admin = createAdminClient()
  // The server can't delete these rows on purpose; the cascade does.
  for (const id of createdUserIds) {
    await admin.auth.admin.deleteUser(id)
  }
})

describe("brokerage tables on the local Supabase", () => {
  let alice: { id: string; email: string }
  let bob: { id: string; email: string }
  let aliceClient: SupabaseClient
  let repository: SupabaseBrokerageRepository

  beforeAll(async () => {
    assertLocalSupabase()
    alice = await createUser("alice")
    bob = await createUser("bob")
    aliceClient = await signedInClient(alice.email)
    repository = new SupabaseBrokerageRepository(createAdminClient())
  })

  it("stores a credential and reads it back for its owner only", async () => {
    const credential = credentialFor(alice.id)

    await expect(
      repository.insertCredentialIfAbsent(credential),
    ).resolves.toEqual({ credential, created: true })
    await expect(
      repository.findCredential(alice.id, "snaptrade"),
    ).resolves.toEqual(credential)
    await expect(
      repository.findCredential(bob.id, "snaptrade"),
    ).resolves.toBeNull()
  })

  it("keeps the first credential when two connects race", async () => {
    await expect(
      repository.insertCredentialIfAbsent(credentialFor(alice.id, "b")),
    ).resolves.toEqual({ credential: credentialFor(alice.id), created: false })
  })

  it("records consents per terms version", async () => {
    const consent = {
      userId: alice.id,
      provider: "snaptrade" as const,
      termsVersion: "2025-01-08",
    }

    await expect(repository.hasConsent(consent)).resolves.toBe(false)
    await repository.recordConsent(consent)
    await repository.recordConsent(consent)

    await expect(repository.hasConsent(consent)).resolves.toBe(true)
    await expect(
      repository.hasConsent({ ...consent, termsVersion: "2027-01-01" }),
    ).resolves.toBe(false)
    await expect(
      repository.hasConsent({ ...consent, userId: bob.id }),
    ).resolves.toBe(false)
  })

  it("rejects a provider the schema doesn't know", async () => {
    const { error } = await createAdminClient()
      .from(CREDENTIALS_TABLE)
      .insert({
        user_id: bob.id,
        provider: "plaid",
        provider_user_id: `it-${runId}-plaid`,
        encrypted_secret: "v1.x.y.z",
      })
    expect(error?.code).toBe("23514")
  })

  it("keeps signed-in users out entirely, even for their own rows", async () => {
    for (const table of TABLES) {
      const read = await aliceClient.from(table).select("*").limit(1)
      expect(read.error?.code).toBe("42501")

      const insert = await aliceClient
        .from(table)
        .insert({ user_id: alice.id, provider: "snaptrade" })
      expect(insert.error?.code).toBe("42501")

      const update = await aliceClient
        .from(table)
        .update({ provider: "snaptrade" })
        .eq("user_id", alice.id)
      expect(update.error?.code).toBe("42501")

      const remove = await aliceClient
        .from(table)
        .delete()
        .eq("user_id", alice.id)
      expect(remove.error?.code).toBe("42501")
    }
  })

  it("keeps signed-out requests out", async () => {
    const anon = createPublishableClient()
    for (const table of TABLES) {
      const read = await anon.from(table).select("*").limit(1)
      expect(read.error?.code).toBe("42501")
    }
  })

  it("lets the server only read and append, never edit or delete", async () => {
    const admin = createAdminClient()

    const editSecret = await admin
      .from(CREDENTIALS_TABLE)
      .update({ encrypted_secret: "v1.tampered.x.y" })
      .eq("user_id", alice.id)
    expect(editSecret.error?.code).toBe("42501")

    const editConsent = await admin
      .from(CONSENTS_TABLE)
      .update({ terms_version: "forged" })
      .eq("user_id", alice.id)
    expect(editConsent.error?.code).toBe("42501")

    for (const table of TABLES) {
      const remove = await admin.from(table).delete().eq("user_id", alice.id)
      expect(remove.error?.code).toBe("42501")
    }
  })

  it("deletes credentials and consents with the user", async () => {
    const temp = await createUser("temp")
    await repository.insertCredentialIfAbsent(credentialFor(temp.id))
    await repository.recordConsent({
      userId: temp.id,
      provider: "snaptrade",
      termsVersion: "2025-01-08",
    })

    const admin = createAdminClient()
    const { error } = await admin.auth.admin.deleteUser(temp.id)
    expect(error).toBeNull()

    for (const table of TABLES) {
      const { data } = await admin
        .from(table)
        .select("user_id")
        .eq("user_id", temp.id)
      expect(data).toEqual([])
    }
  })
})

describe("brokerage webhook events on the local Supabase", () => {
  let carol: { id: string; email: string }
  let carolClient: SupabaseClient
  let repository: SupabaseBrokerageRepository

  const event = (webhookId: string) => ({
    webhookId: `it-${runId}-${webhookId}`,
    provider: "snaptrade" as const,
    eventType: "CONNECTION_ADDED",
    userId: carol.id,
    connectionId: "a0231bd2-9b77-4732-ba78-f9c6af6a1a62",
    accountId: null,
    occurredAt: "2026-11-29T10:00:00.000Z",
  })

  beforeAll(async () => {
    assertLocalSupabase()
    carol = await createUser("carol")
    carolClient = await signedInClient(carol.email)
    repository = new SupabaseBrokerageRepository(createAdminClient())
    await repository.insertCredentialIfAbsent(credentialFor(carol.id))
  })

  it("finds the user behind a provider user id", async () => {
    await expect(
      repository.findUserIdByProviderUserId(
        "snaptrade",
        credentialFor(carol.id).providerUserId,
      ),
    ).resolves.toBe(carol.id)
    await expect(
      repository.findUserIdByProviderUserId("snaptrade", "not-ours"),
    ).resolves.toBeNull()
  })

  it("stores an event once and reports the latest arrival", async () => {
    await expect(
      repository.latestEventReceivedAt(carol.id, "snaptrade"),
    ).resolves.toBeNull()

    await expect(repository.insertEvent(event("one"))).resolves.toBe("created")
    await expect(repository.insertEvent(event("one"))).resolves.toBe(
      "duplicate",
    )
    const first = await repository.latestEventReceivedAt(carol.id, "snaptrade")
    expect(first).toEqual(expect.any(String))

    await repository.insertEvent(event("two"))
    const second = await repository.latestEventReceivedAt(carol.id, "snaptrade")
    expect(new Date(second ?? 0).getTime()).toBeGreaterThanOrEqual(
      new Date(first ?? 0).getTime(),
    )
  })

  it("deletes only events received before a cutoff", async () => {
    await repository.deleteEventsBefore(carol.id, "snaptrade", new Date(0))
    const { data: kept } = await createAdminClient()
      .from(EVENTS_TABLE)
      .select("webhook_id")
      .eq("user_id", carol.id)
    expect(kept).toHaveLength(2)

    await repository.deleteEventsBefore(
      carol.id,
      "snaptrade",
      new Date(Date.now() + 60_000),
    )
    await expect(
      repository.latestEventReceivedAt(carol.id, "snaptrade"),
    ).resolves.toBeNull()
  })

  it("keeps signed-in users and signed-out requests out", async () => {
    await repository.insertEvent(event("three"))

    const read = await carolClient.from(EVENTS_TABLE).select("*").limit(1)
    expect(read.error?.code).toBe("42501")
    const insert = await carolClient.from(EVENTS_TABLE).insert({
      webhook_id: `it-${runId}-forged`,
      provider: "snaptrade",
      event_type: "CONNECTION_ADDED",
      user_id: carol.id,
      occurred_at: new Date().toISOString(),
    })
    expect(insert.error?.code).toBe("42501")

    const anon = await createPublishableClient()
      .from(EVENTS_TABLE)
      .select("*")
      .limit(1)
    expect(anon.error?.code).toBe("42501")
  })

  it("never lets the server rewrite an event", async () => {
    const { error } = await createAdminClient()
      .from(EVENTS_TABLE)
      .update({ event_type: "FORGED" })
      .eq("user_id", carol.id)
    expect(error?.code).toBe("42501")
  })

  it("deletes a user's events with the user", async () => {
    const temp = await createUser("temp-events")
    await repository.insertCredentialIfAbsent(credentialFor(temp.id))
    await repository.insertEvent({ ...event("temp"), userId: temp.id })

    const admin = createAdminClient()
    await admin.auth.admin.deleteUser(temp.id)

    const { data } = await admin
      .from(EVENTS_TABLE)
      .select("webhook_id")
      .eq("user_id", temp.id)
    expect(data).toEqual([])
  })
})
