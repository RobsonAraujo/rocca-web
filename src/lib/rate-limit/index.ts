import "server-only"

import { getServerEnv } from "@/lib/env"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

import {
  createInMemoryQuota,
  createSupabaseAiQuota,
  type DailyQuota,
} from "./daily-quota"

export type { DailyQuota } from "./daily-quota"

/**
 * AI requests (Ask Rocca answers and "Rocca's take") per user per UTC day.
 * Each one costs money on a paid tier and a slot of a shared limit on a free
 * one.
 */
export const AI_DAILY_LIMIT = 50

// Kept on globalThis so the in-memory counts survive dev hot reloads.
const store = globalThis as typeof globalThis & {
  __roccaAiQuota?: DailyQuota
}

/** The AI quota: in Postgres when the secret key is set, otherwise in memory. */
export function getAiQuota(): DailyQuota {
  const env = getServerEnv()
  if (env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SECRET_KEY) {
    return createSupabaseAiQuota(
      createSupabaseAdminClient(
        env.NEXT_PUBLIC_SUPABASE_URL,
        env.SUPABASE_SECRET_KEY,
      ),
      AI_DAILY_LIMIT,
    )
  }
  if (!store.__roccaAiQuota) {
    console.warn(
      "[rate-limit] No SUPABASE_SECRET_KEY: counting AI usage in memory. It resets on restart.",
    )
    store.__roccaAiQuota = createInMemoryQuota(AI_DAILY_LIMIT)
  }
  return store.__roccaAiQuota
}
