import "server-only"

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * A Supabase client with the secret key (sb_secret_...): it bypasses RLS.
 * Only for system work that has no user session or must not be reachable
 * through the API (waitlist, brokerage credentials, jobs, webhooks). Reading a
 * user's own data goes through `createSupabaseServerClient()` instead.
 */
export function createSupabaseAdminClient(
  url: string,
  secretKey: string,
): SupabaseClient {
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
