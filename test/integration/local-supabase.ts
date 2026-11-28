import { createClient } from "@supabase/supabase-js"

/**
 * Shared setup for `*.integration.test.ts`. These tests write and delete
 * data, so they refuse to run against anything but the local Supabase
 * (`pnpm db:start`, keys from `pnpm db:status` in .env.local).
 */

export const localSupabase = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  secretKey: process.env.SUPABASE_SECRET_KEY ?? "",
  publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
}

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost"])

export function isLocalSupabase() {
  const { url } = localSupabase
  return LOCAL_HOSTS.has(URL.canParse(url) ? new URL(url).hostname : "")
}

/** Use in `beforeAll`. Throws before any test touches a non-local project. */
export function assertLocalSupabase() {
  if (!isLocalSupabase()) {
    throw new Error(
      `Integration tests only run against a local Supabase. NEXT_PUBLIC_SUPABASE_URL is "${localSupabase.url || "(empty)"}". Run \`pnpm db:start\` and point .env.local at it.`,
    )
  }
  if (!localSupabase.secretKey || !localSupabase.publishableKey) {
    throw new Error(
      "Set SUPABASE_SECRET_KEY and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local (values from `pnpm db:status`).",
    )
  }
}

/** Sessionless clients: nothing is persisted or refreshed between tests. */
export const testClientOptions = {
  auth: { persistSession: false, autoRefreshToken: false },
}

/** Bypasses RLS. Only for setup and cleanup, never for the assertion itself. */
export function createAdminClient() {
  return createClient(
    localSupabase.url,
    localSupabase.secretKey,
    testClientOptions,
  )
}

/** What a browser or a signed-out request would use. */
export function createPublishableClient() {
  return createClient(
    localSupabase.url,
    localSupabase.publishableKey,
    testClientOptions,
  )
}

/** Unique per run, so a leftover row never breaks the next run. */
export function createRunId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
