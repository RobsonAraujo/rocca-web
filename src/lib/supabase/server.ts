import "server-only"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

import { authCookieOptions, requireSupabaseAuthConfig } from "./config"

/**
 * A Supabase client acting as the visitor: publishable key plus their
 * session cookies, so RLS applies. Create one per request and never keep it
 * (no module or globalThis cache): it carries one person's session.
 */
export async function createSupabaseServerClient() {
  const { url, publishableKey } = requireSupabaseAuthConfig()
  const cookieStore = await cookies()

  return createServerClient(url, publishableKey, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // Server Components can't set cookies, and that's fine: the proxy
          // refreshes the session before any page renders. Server Actions and
          // Route Handlers can, so their writes go through.
        }
      },
    },
  })
}

/** Supabase names every auth cookie (and its chunks) `sb-<ref>-auth-token…`. */
const AUTH_COOKIE_PATTERN = /^sb-[a-z0-9]+-auth-token/

/**
 * Deletes this device's auth cookies without asking Supabase. Sign-out falls
 * back to it when the API call fails, so signing out always works locally.
 * Only from a Server Action or Route Handler.
 */
export async function clearSupabaseAuthCookies() {
  const cookieStore = await cookies()
  for (const { name } of cookieStore.getAll()) {
    if (AUTH_COOKIE_PATTERN.test(name)) cookieStore.delete(name)
  }
}
