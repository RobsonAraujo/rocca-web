import type { SupabaseClient } from "@supabase/supabase-js"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import {
  assertLocalSupabase,
  createAdminClient,
  createPublishableClient,
  createRunId,
} from "@test/integration/local-supabase"
import { createTestUsers } from "@test/integration/users"

import { createSupabaseAiTokenLog } from "../token-usage"

/**
 * Runs against the LOCAL Supabase: AI tokens per user, day, provider and
 * model (migration 0008), written only with the server's secret key.
 */

const users = createTestUsers(createRunId())

function record(
  client: SupabaseClient,
  userId: string,
  {
    provider = "groq",
    model = "openai/gpt-oss-120b",
    input = 2000,
    output = 200,
  } = {},
) {
  return client.rpc("record_ai_tokens", {
    p_user_id: userId,
    p_provider: provider,
    p_model: model,
    p_input: input,
    p_output: output,
  })
}

describe("AI token usage on the local Supabase", () => {
  let alice: { id: string; client: SupabaseClient }

  beforeAll(async () => {
    assertLocalSupabase()
    alice = await users.create("tokens-alice")
  })

  afterAll(() => users.cleanup())

  it("adds up the day's tokens per provider and model", async () => {
    const admin = createAdminClient()
    await record(admin, alice.id)
    const same = await record(admin, alice.id, { input: 500, output: 50 })
    expect(same.error).toBeNull()
    expect(same.data).toEqual({
      total_input_tokens: 2500,
      total_output_tokens: 250,
      total_answers: 2,
    })

    const other = await record(admin, alice.id, {
      provider: "anthropic",
      model: "claude-sonnet",
    })
    expect(other.data).toEqual({
      total_input_tokens: 2000,
      total_output_tokens: 200,
      total_answers: 1,
    })
  })

  it("records through the app's log with the secret key", async () => {
    const log = createSupabaseAiTokenLog(createAdminClient())
    await expect(
      log.record(alice.id, {
        provider: "groq",
        model: "log-test",
        inputTokens: 10,
        outputTokens: 1,
      }),
    ).resolves.toBeUndefined()
  })

  it("refuses negative counts", async () => {
    const { error } = await record(createAdminClient(), alice.id, { input: -1 })
    expect(error?.code).toBe("22023")
  })

  it("keeps users and signed-out callers from writing or reading usage", async () => {
    const asUser = await record(alice.client, alice.id)
    expect(asUser.error?.code).toBe("42501")
    const signedOut = await record(createPublishableClient(), alice.id)
    expect(signedOut.error?.code).toBe("42501")

    const read = await alice.client.from("ai_token_usage").select("*")
    expect(read.error?.code).toBe("42501")
  })
})
