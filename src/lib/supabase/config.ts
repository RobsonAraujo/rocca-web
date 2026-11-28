import "server-only"

import { getServerEnv, type ServerEnv } from "@/lib/env"

export type SupabaseAuthConfig = { url: string; publishableKey: string }

/**
 * Session cookie settings. No browser code ever reads the session (there's
 * no Supabase client on the client), so the cookies can be `httpOnly`: a
 * script injected into the page can't steal the tokens.
 */
export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const

/**
 * The project URL and publishable key that auth needs, or null when they
 * aren't set (e.g. Vercel Preview today). Callers decide how to fail: the
 * proxy treats it as "no session", a sign-in attempt shows a generic error.
 */
export function getSupabaseAuthConfig(
  env: ServerEnv = getServerEnv(),
): SupabaseAuthConfig | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !publishableKey) return null
  return { url, publishableKey }
}

export function requireSupabaseAuthConfig(): SupabaseAuthConfig {
  const config = getSupabaseAuthConfig()
  if (!config) {
    throw new Error(
      "Supabase Auth isn't configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    )
  }
  return config
}
