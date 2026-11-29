import type { SupabaseClient } from "@supabase/supabase-js"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import {
  assertLocalSupabase,
  createAdminClient,
  createPublishableClient,
  createRunId,
  isLocalSupabase,
} from "@test/integration/local-supabase"

import { PROFILES_TABLE, SupabaseProfileRepository } from "../supabase"

/**
 * Runs against the LOCAL Supabase. Checks what unit tests can't: the sign-up
 * trigger, and that RLS plus the revoked grants keep each user to their own
 * profile, read-only.
 */

const runId = createRunId()
const password = `it-${runId}-Pa55word`
const createdUserIds: string[] = []

async function createUser(label: string, metadata: Record<string, string>) {
  const admin = createAdminClient()
  const { data, error } = await admin.auth.admin.createUser({
    email: `it-${runId}-${label}@example.com`,
    password,
    email_confirm: true,
    user_metadata: metadata,
  })
  if (error || !data.user) throw error ?? new Error("No user created")
  createdUserIds.push(data.user.id)
  return data.user
}

async function signedInClient(email: string): Promise<SupabaseClient> {
  const client = createPublishableClient()
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  return client
}

describe("profiles on the local Supabase", () => {
  let alice: { id: string; email: string }
  let bob: { id: string; email: string }
  let aliceClient: SupabaseClient

  beforeAll(async () => {
    assertLocalSupabase()
    const a = await createUser("alice", { full_name: "  Alice Example  " })
    const b = await createUser("bob", { name: "Bob from Google" })
    alice = { id: a.id, email: a.email ?? "" }
    bob = { id: b.id, email: b.email ?? "" }
    aliceClient = await signedInClient(alice.email)
  })

  afterAll(async () => {
    if (!isLocalSupabase()) return
    const admin = createAdminClient()
    for (const id of createdUserIds) {
      await admin.auth.admin.deleteUser(id)
    }
  })

  it("creates a profile on sign-up, from the form name or Google's", async () => {
    const admin = createAdminClient()
    const { data, error } = await admin
      .from(PROFILES_TABLE)
      .select("id, full_name")
      .in("id", [alice.id, bob.id])
    expect(error).toBeNull()
    expect(data).toEqual(
      expect.arrayContaining([
        { id: alice.id, full_name: "Alice Example" },
        { id: bob.id, full_name: "Bob from Google" },
      ]),
    )
  })

  it("stores no name when none is given, and caps a long one", async () => {
    const blank = await createUser("blank", { full_name: "   " })
    const long = await createUser("long", { full_name: "x".repeat(300) })

    const admin = createAdminClient()
    const { data } = await admin
      .from(PROFILES_TABLE)
      .select("id, full_name")
      .in("id", [blank.id, long.id])
    expect(data).toEqual(
      expect.arrayContaining([
        { id: blank.id, full_name: null },
        { id: long.id, full_name: "x".repeat(120) },
      ]),
    )
  })

  it("lets a user read their own profile through the repository", async () => {
    const repository = new SupabaseProfileRepository(aliceClient)

    await expect(repository.findById(alice.id)).resolves.toEqual({
      id: alice.id,
      fullName: "Alice Example",
    })
  })

  it("hides every other user's profile", async () => {
    const repository = new SupabaseProfileRepository(aliceClient)
    await expect(repository.findById(bob.id)).resolves.toBeNull()

    const { data, error } = await aliceClient.from(PROFILES_TABLE).select("id")
    expect(error).toBeNull()
    expect(data).toEqual([{ id: alice.id }])
  })

  it("doesn't let a signed-in user write profiles", async () => {
    const update = await aliceClient
      .from(PROFILES_TABLE)
      .update({ full_name: "Hacked" })
      .eq("id", alice.id)
    expect(update.error?.code).toBe("42501")

    const insert = await aliceClient
      .from(PROFILES_TABLE)
      .insert({ id: bob.id, full_name: "Hacked" })
    expect(insert.error?.code).toBe("42501")

    const remove = await aliceClient
      .from(PROFILES_TABLE)
      .delete()
      .eq("id", alice.id)
    expect(remove.error?.code).toBe("42501")
  })

  it("keeps signed-out requests out entirely", async () => {
    const anon = createPublishableClient()
    const read = await anon.from(PROFILES_TABLE).select("id").limit(1)
    expect(read.error?.code).toBe("42501")
  })

  it("doesn't expose the sign-up trigger as an RPC", async () => {
    const asUser = await aliceClient.rpc("handle_new_user")
    expect(asUser.error).not.toBeNull()

    const asAnon = await createPublishableClient().rpc("handle_new_user")
    expect(asAnon.error).not.toBeNull()
  })

  it("deletes the profile with the user", async () => {
    const temp = await createUser("temp", { full_name: "Temp" })
    const admin = createAdminClient()
    await admin.auth.admin.deleteUser(temp.id)

    const { data } = await admin
      .from(PROFILES_TABLE)
      .select("id")
      .eq("id", temp.id)
    expect(data).toEqual([])
  })
})
