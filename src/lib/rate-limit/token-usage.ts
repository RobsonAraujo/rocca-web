import type { SupabaseClient } from "@supabase/supabase-js"

/** The tokens one AI answer used, as the provider reported them. */
export type AiTokenUsage = {
  provider: string
  model: string
  inputTokens: number
  outputTokens: number
}

/**
 * Each user's AI tokens per UTC day, provider and model: usage per month,
 * and its cost (every model has its own price). Counts only, never content.
 */
export interface AiTokenLog {
  record(userId: string, usage: AiTokenUsage): Promise<void>
}

/** Only the part of the client this uses, so tests can fake it. */
export type TokenLogSupabaseClient = Pick<SupabaseClient, "rpc">

/**
 * The log in Postgres (`record_ai_tokens`, migration 0008). Needs the
 * secret-key client: only `service_role` may call the function, so a user
 * can't write their own numbers.
 */
export function createSupabaseAiTokenLog(
  client: TokenLogSupabaseClient,
): AiTokenLog {
  return {
    async record(userId, usage) {
      const { error } = await client.rpc("record_ai_tokens", {
        p_user_id: userId,
        p_provider: usage.provider,
        p_model: usage.model,
        p_input: usage.inputTokens,
        p_output: usage.outputTokens,
      })
      if (error) {
        throw new Error(`Failed to record AI tokens: ${error.message}`, {
          cause: error,
        })
      }
    },
  }
}

export type TokenUsageRow = {
  userId: string
  day: string
  provider: string
  model: string
  inputTokens: number
  outputTokens: number
  answers: number
}

/** For tests and local runs without Supabase: adds up in memory. */
export function createInMemoryAiTokenLog(
  now: () => Date = () => new Date(),
): AiTokenLog & { rows(): TokenUsageRow[] } {
  const rows = new Map<string, TokenUsageRow>()
  return {
    async record(userId, usage) {
      const day = now().toISOString().slice(0, 10)
      const key = [userId, day, usage.provider, usage.model].join("\u0000")
      const row = rows.get(key) ?? {
        userId,
        day,
        provider: usage.provider,
        model: usage.model,
        inputTokens: 0,
        outputTokens: 0,
        answers: 0,
      }
      rows.set(key, {
        ...row,
        inputTokens: row.inputTokens + usage.inputTokens,
        outputTokens: row.outputTokens + usage.outputTokens,
        answers: row.answers + 1,
      })
    },
    rows: () => [...rows.values()],
  }
}
