import { describe, expect, it, vi } from "vitest"

import {
  createInMemoryAiTokenLog,
  createSupabaseAiTokenLog,
  type TokenLogSupabaseClient,
} from "../token-usage"

const groq = {
  provider: "groq",
  model: "openai/gpt-oss-120b",
  inputTokens: 2000,
  outputTokens: 200,
}

describe("createInMemoryAiTokenLog", () => {
  it("adds up per user, UTC day, provider and model", async () => {
    let now = new Date("2026-12-10T23:59:00Z")
    const log = createInMemoryAiTokenLog(() => now)

    await log.record("a", groq)
    await log.record("a", groq)
    await log.record("a", { ...groq, provider: "anthropic", model: "claude" })
    await log.record("b", groq)
    now = new Date("2026-12-11T00:00:01Z")
    await log.record("a", groq)

    expect(log.rows()).toEqual([
      expect.objectContaining({
        userId: "a",
        day: "2026-12-10",
        provider: "groq",
        inputTokens: 4000,
        outputTokens: 400,
        answers: 2,
      }),
      expect.objectContaining({
        userId: "a",
        provider: "anthropic",
        answers: 1,
      }),
      expect.objectContaining({ userId: "b", answers: 1 }),
      expect.objectContaining({ userId: "a", day: "2026-12-11", answers: 1 }),
    ])
  })
})

describe("createSupabaseAiTokenLog", () => {
  it("adds the answer's tokens through the database function", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: null })
    const log = createSupabaseAiTokenLog({
      rpc,
    } as unknown as TokenLogSupabaseClient)

    await log.record("user-1", groq)

    expect(rpc).toHaveBeenCalledWith("record_ai_tokens", {
      p_user_id: "user-1",
      p_provider: "groq",
      p_model: "openai/gpt-oss-120b",
      p_input: 2000,
      p_output: 200,
    })
  })

  it("throws on a database error, with the cause", async () => {
    const error = { message: "permission denied" }
    const log = createSupabaseAiTokenLog({
      rpc: vi.fn().mockResolvedValue({ data: null, error }),
    } as unknown as TokenLogSupabaseClient)

    await expect(log.record("u", groq)).rejects.toMatchObject({
      message: expect.stringMatching(/Failed to record AI tokens/),
      cause: error,
    })
  })
})
