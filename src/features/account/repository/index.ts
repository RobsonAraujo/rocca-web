import "server-only"

import { createSupabaseServerClient } from "@/lib/supabase/server"

import { SupabaseProfileRepository } from "./supabase"
import type { ProfileRepository } from "./types"

export type { Profile, ProfileRepository } from "./types"

/**
 * The profile repository for this request, reading as the signed-in user so
 * RLS applies. Unlike the waitlist repository it's never cached: the client
 * inside carries one person's session.
 */
export async function getProfileRepository(): Promise<ProfileRepository> {
  return new SupabaseProfileRepository(await createSupabaseServerClient())
}
