import "server-only"

import type { SupabaseClient } from "@supabase/supabase-js"
import { z } from "zod"

import type { Profile, ProfileRepository } from "./types"

export const PROFILES_TABLE = "profiles"

/** Only the part of the client this repository uses, so tests can fake it. */
export type ProfileSupabaseClient = Pick<SupabaseClient, "from">

const profileRowSchema = z.object({
  id: z.string(),
  full_name: z.string().nullable(),
})

/**
 * Reads `public.profiles` (see supabase/migrations). The client must carry
 * the signed-in user's session (publishable key + cookies), never the secret
 * key: RLS is the second check that a user only sees their own row.
 */
export class SupabaseProfileRepository implements ProfileRepository {
  constructor(private readonly client: ProfileSupabaseClient) {}

  async findById(userId: string): Promise<Profile | null> {
    const { data, error } = await this.client
      .from(PROFILES_TABLE)
      .select("id, full_name")
      .eq("id", userId)
      .maybeSingle()

    if (error) {
      throw new Error(`Failed to read profile: ${error.message}`, {
        cause: error,
      })
    }
    if (!data) return null

    const row = profileRowSchema.parse(data)
    return { id: row.id, fullName: row.full_name }
  }
}
