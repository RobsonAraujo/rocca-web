import "server-only"

import { createSupabaseServerClient } from "@/lib/supabase/server"

import { SupabaseAuthGateway } from "./supabase"
import type { AuthGateway } from "./types"

export type { AuthGateway } from "./types"

/**
 * A gateway bound to this request's cookies. Create one per request and
 * never cache it: it acts as one visitor.
 */
export async function getAuthGateway(): Promise<AuthGateway> {
  return new SupabaseAuthGateway(await createSupabaseServerClient())
}
