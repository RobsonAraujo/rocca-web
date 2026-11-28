import { createServerClient } from "@supabase/ssr"
import { type NextRequest, NextResponse } from "next/server"

import { toSessionUser } from "@/lib/auth/claims"
import { decideRouteAccess, getRouteAccess } from "@/lib/auth/route-access"

import { authCookieOptions, getSupabaseAuthConfig } from "./config"

/**
 * Runs in `src/proxy.ts` before auth and app pages render: refreshes the
 * session (only here can a refreshed token be written back before render)
 * and redirects optimistically. Pages and actions still verify the session.
 */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  // The landing, demo and preview never pay for a session check.
  if (getRouteAccess(pathname) === "public") return NextResponse.next()

  let response = NextResponse.next({ request })
  let isSignedIn = false

  const config = getSupabaseAuthConfig()
  if (config) {
    const supabase = createServerClient(config.url, config.publishableKey, {
      cookieOptions: authCookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          // The page rendering after us must see the refreshed tokens, and
          // the browser must get them too.
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value)
          }
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
          // No-store headers: a CDN must never cache one user's session.
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value)
          }
        },
      },
    })

    // Nothing may run between creating the client and this call (Supabase:
    // it causes random sign-outs). getClaims verifies the JWT and refreshes
    // it when it has expired.
    const { data } = await supabase.auth.getClaims()
    isSignedIn = toSessionUser(data?.claims) !== null
  } else {
    // Fail closed: without auth config nobody counts as signed in.
    console.warn(
      "[auth] Supabase Auth isn't configured; treating as signed out.",
    )
  }

  const decision = decideRouteAccess({ pathname, search, isSignedIn })
  if (decision.type === "continue") return response

  const redirect = NextResponse.redirect(new URL(decision.to, request.url))
  // Keep any refreshed session cookies and cache headers on the redirect.
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie)
  const cacheControl = response.headers.get("cache-control")
  if (cacheControl) redirect.headers.set("cache-control", cacheControl)
  return redirect
}
