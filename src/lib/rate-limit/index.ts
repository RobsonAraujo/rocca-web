import "server-only"

import { getServerEnv } from "@/lib/env"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

import {
  createInMemoryQuota,
  createSupabaseAiQuota,
  type DailyQuota,
} from "./daily-quota"
import {
  type AiTokenLog,
  createInMemoryAiTokenLog,
  createSupabaseAiTokenLog,
} from "./token-usage"

export type { DailyQuota } from "./daily-quota"
export type { AiTokenLog, AiTokenUsage } from "./token-usage"

/**
 * AI requests (Ask Rocca answers and "Rocca's take") per user per UTC day.
 * Each one costs money on a paid tier and a slot of a shared limit on a free
 * one.
 */
export const AI_DAILY_LIMIT = 50

// Kept on globalThis so the in-memory counts survive dev hot reloads.
const store = globalThis as typeof globalThis & {
  __roccaAiQuota?: DailyQuota
  __roccaAiTokenLog?: AiTokenLog
}

/** The secret-key client, or null when the key isn't set (counts stay in memory). */
function adminClient() {
  const env = getServerEnv()
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SECRET_KEY) return null
  return createSupabaseAdminClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
  )
}

/** The AI quota: in Postgres when the secret key is set, otherwise in memory. */
export function getAiQuota(): DailyQuota {
  const client = adminClient()
  if (client) return createSupabaseAiQuota(client, AI_DAILY_LIMIT)
  if (!store.__roccaAiQuota) {
    console.warn(
      "[rate-limit] No SUPABASE_SECRET_KEY: counting AI usage in memory. It resets on restart.",
    )
    store.__roccaAiQuota = createInMemoryQuota(AI_DAILY_LIMIT)
  }
  return store.__roccaAiQuota
}

/** Each user's AI tokens: in Postgres when the secret key is set, otherwise in memory. */
export function getAiTokenLog(): AiTokenLog {
  const client = adminClient()
  if (client) return createSupabaseAiTokenLog(client)
  if (!store.__roccaAiTokenLog) {
    console.warn(
      "[rate-limit] No SUPABASE_SECRET_KEY: counting AI tokens in memory. They reset on restart.",
    )
    store.__roccaAiTokenLog = createInMemoryAiTokenLog()
  }
  return store.__roccaAiTokenLog
}
