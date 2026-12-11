import type { SupabaseClient } from "@supabase/supabase-js"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createSupabaseAiQuota } from "@/lib/rate-limit/daily-quota"
import {
  assertLocalSupabase,
  createAdminClient,
  createPublishableClient,
  createRunId,
} from "@test/integration/local-supabase"
import { createTestUsers } from "@test/integration/users"

import { PROFILES_TABLE, SupabaseProfileRepository } from "../supabase"

/**
 * Runs against the LOCAL Supabase: the AI switch (migration 0007) only
 * changes the caller's own row, and the AI quota can only be counted by the
 * server's secret key.
 */

const users = createTestUsers(createRunId())

describe("AI access and quota on the local Supabase", () => {
  let alice: { id: string; client: SupabaseClient }
  let bob: { id: string; client: SupabaseClient }

  beforeAll(async () => {
    assertLocalSupabase()
    alice = await users.create("ai-alice")
    bob = await users.create("ai-bob")
  })

  afterAll(() => users.cleanup())

  it("is off by default and turned on by the user themselves", async () => {
    const repository = new SupabaseProfileRepository(alice.client)
    await expect(repository.findAiAccess(alice.id)).resolves.toBe(false)

    await repository.setAiAccess(true)

    await expect(repository.findAiAccess(alice.id)).resolves.toBe(true)
    const { data } = await createAdminClient()
      .from(PROFILES_TABLE)
      .select("ai_access, ai_access_changed_at")
      .eq("id", alice.id)
      .single()
    expect(data?.ai_access_changed_at).toEqual(expect.any(String))
  })

  it("never changes or shows anyone else's switch", async () => {
    await new SupabaseProfileRepository(bob.client).setAiAccess(true)

    await expect(
      new SupabaseProfileRepository(alice.client).findAiAccess(bob.id),
    ).resolves.toBe(false)
    const update = await alice.client
      .from(PROFILES_TABLE)
      .update({ ai_access: false })
      .eq("id", bob.id)
    expect(update.error?.code).toBe("42501")
    await expect(
      new SupabaseProfileRepository(bob.client).findAiAccess(bob.id),
    ).resolves.toBe(true)
  })

  it("keeps signed-out callers away from the switch", async () => {
    const { error } = await createPublishableClient().rpc("set_ai_access", {
      enabled: true,
    })
    expect(error?.code).toBe("42501")
  })

  it("counts AI requests up to the limit, per user, with the secret key only", async () => {
    const quota = createSupabaseAiQuota(createAdminClient(), 2)
    await expect(quota.consume(alice.id)).resolves.toBe(true)
    await expect(quota.consume(alice.id)).resolves.toBe(true)
    await expect(quota.consume(alice.id)).resolves.toBe(false)
    await expect(quota.consume(bob.id)).resolves.toBe(true)

    // A user can't count (or reset) their own usage, nor read it.
    const asUser = await alice.client.rpc("consume_ai_quota", {
      p_user_id: alice.id,
      p_daily_limit: 1000,
    })
    expect(asUser.error?.code).toBe("42501")
    const read = await alice.client.from("ai_usage").select("requests")
    expect(read.error?.code).toBe("42501")
  })
})
