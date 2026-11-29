import "server-only"

import { getServerEnv, type ServerEnv } from "@/lib/env"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

import { SupabaseBrokerageRepository } from "./supabase"
import type { BrokerageRepository } from "./types"

export type {
  BrokerageConsent,
  BrokerageEvent,
  BrokerageCredential,
  BrokerageRepository,
  InsertCredentialResult,
} from "./types"

/**
 * The brokerage tables, through the secret key. No in-memory fallback: a lost
 * credential would orphan the user we registered at SnapTrade, so without
 * Supabase this throws (env.ts already requires it with the SnapTrade keys).
 */
export function getBrokerageRepository(
  env: ServerEnv = getServerEnv(),
): BrokerageRepository {
  const url = env.NEXT_PUBLIC_SUPABASE_URL
  const secretKey = env.SUPABASE_SECRET_KEY
  if (!url || !secretKey) {
    throw new Error(
      "Brokerage connections need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.",
    )
  }
  return new SupabaseBrokerageRepository(
    createSupabaseAdminClient(url, secretKey),
  )
}
