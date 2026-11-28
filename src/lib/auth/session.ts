import "server-only"

import { cacheLife } from "next/cache"
import { redirect } from "next/navigation"

import { routes } from "@/config/routes"
import { createSupabaseServerClient } from "@/lib/supabase/server"

import { type SessionUser, toSessionUser } from "./claims"

/**
 * The Data Access Layer for "who is signed in". The only code that asks the
 * auth provider; everything else calls one of these two functions.
 */

/**
 * For Server Actions and Route Handlers: the signed-in user, or null.
 * Verifies the JWT on every call (never cached), so use it right before
 * reading or writing user data.
 */
export async function verifySession(): Promise<SessionUser | null> {
  const supabase = await createSupabaseServerClient()
  const { data } = await supabase.auth.getClaims()
  return toSessionUser(data?.claims)
}

/**
 * For rendering: the signed-in user, or a redirect to sign-in. Call it in
 * the page (or a component inside <Suspense>), not in a layout: layouts
 * don't re-render on navigation.
 *
 * `use cache: private` keeps the result in this browser only (never in a
 * server cache), so authenticated pages can be prefetched. The redirect
 * throws, so only a resolved user is ever cached.
 */
export async function getCurrentUser(): Promise<SessionUser> {
  "use cache: private"
  cacheLife("minutes")

  const user = await verifySession()
  if (!user) redirect(routes.signIn)
  return user
}
