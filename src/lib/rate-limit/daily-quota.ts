import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * A per-user allowance that resets at midnight UTC. `consume` counts one use
 * and says whether it was within the limit; a refused use isn't counted.
 */
export interface DailyQuota {
  readonly limit: number
  consume(userId: string): Promise<boolean>
}

/** Only the part of the client this uses, so tests can fake it. */
export type QuotaSupabaseClient = Pick<SupabaseClient, "rpc">

/**
 * The AI quota in Postgres (`consume_ai_quota`, migration 0007): atomic, so
 * two requests at once can't both take the last slot. Needs the secret-key
 * client: only `service_role` may call the function, so a user can't raise
 * their own limit.
 */
export function createSupabaseAiQuota(
  client: QuotaSupabaseClient,
  limit: number,
): DailyQuota {
  return {
    limit,
    async consume(userId) {
      const { data, error } = await client.rpc("consume_ai_quota", {
        p_user_id: userId,
        p_daily_limit: limit,
      })
      if (error) {
        throw new Error(`Failed to count AI usage: ${error.message}`, {
          cause: error,
        })
      }
      return data === true
    },
  }
}

/** For tests and local runs without Supabase: counts in memory. */
export function createInMemoryQuota(
  limit: number,
  now: () => Date = () => new Date(),
): DailyQuota {
  const used = new Map<string, number>()
  return {
    limit,
    async consume(userId) {
      const key = `${userId}:${now().toISOString().slice(0, 10)}`
      const count = used.get(key) ?? 0
      if (count >= limit) return false
      used.set(key, count + 1)
      return true
    },
  }
}
