import { afterAll, beforeAll, describe, expect, it } from "vitest"

import {
  assertLocalSupabase,
  createAdminClient,
  createPublishableClient,
  createRunId,
  isLocalSupabase,
  localSupabase,
} from "@test/integration/local-supabase"

import { createSupabaseWaitlistRepository, WAITLIST_TABLE } from "../supabase"

/**
 * Runs against the LOCAL Supabase (`pnpm db:start`, then
 * `pnpm test:integration`). Checks what unit tests can't: the real table,
 * the case-insensitive unique index, and that RLS + revoked grants keep the
 * public key out.
 */

const { url, secretKey } = localSupabase
const runId = createRunId()
const email = `it-${runId}@example.com`

describe("waitlist on the local Supabase", () => {
  beforeAll(assertLocalSupabase)

  afterAll(async () => {
    if (!isLocalSupabase()) return
    const admin = createAdminClient()
    await admin.from(WAITLIST_TABLE).delete().like("email", `it-${runId}%`)
  })

  it("stores a new signup with its source", async () => {
    const repository = createSupabaseWaitlistRepository(url, secretKey)

    await expect(
      repository.insert({ email, source: "integration" }),
    ).resolves.toBe("created")

    const admin = createAdminClient()
    const { data, error } = await admin
      .from(WAITLIST_TABLE)
      .select("email, source, created_at")
      .eq("email", email)
      .single()
    expect(error).toBeNull()
    expect(data).toMatchObject({ email, source: "integration" })
    expect(data?.created_at).toEqual(expect.any(String))
  })

  it("treats the same email in another case as a duplicate", async () => {
    const repository = createSupabaseWaitlistRepository(url, secretKey)

    await expect(
      repository.insert({ email: email.toUpperCase() }),
    ).resolves.toBe("duplicate")
  })

  it("keeps the public key out: no reads, no writes", async () => {
    const anon = createPublishableClient()

    const read = await anon.from(WAITLIST_TABLE).select("email").limit(1)
    expect(read.error?.code).toBe("42501")

    const write = await anon
      .from(WAITLIST_TABLE)
      .insert({ email: `it-${runId}-anon@example.com` })
    expect(write.error?.code).toBe("42501")
  })
})
