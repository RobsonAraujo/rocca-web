import {
  DEFAULT_SIGNED_IN_PATH,
  GUEST_ONLY_PATHS,
  PROTECTED_PATH_PREFIXES,
  SESSION_AWARE_PATHS,
} from "@/config/routes"

import { buildSignInPath, isPathUnder } from "./redirect"

/**
 * - `protected`: needs a session (the app).
 * - `guest-only`: sign-in and sign-up; signed-in users go to the app.
 * - `session-aware`: reads the session without requiring it (reset password).
 * - `public`: everything else. The proxy leaves it alone, so the landing,
 *   demo and preview never pay for a session check.
 */
export type RouteAccess =
  "protected" | "guest-only" | "session-aware" | "public"

export function getRouteAccess(pathname: string): RouteAccess {
  if (PROTECTED_PATH_PREFIXES.some((prefix) => isPathUnder(pathname, prefix))) {
    return "protected"
  }
  if (GUEST_ONLY_PATHS.some((path) => pathname === path)) return "guest-only"
  if (SESSION_AWARE_PATHS.some((path) => pathname === path)) {
    return "session-aware"
  }
  return "public"
}

export type ProxyDecision =
  { type: "continue" } | { type: "redirect"; to: string }

/**
 * The proxy's optimistic redirect. It only improves UX (no flash of a page
 * the visitor can't use); pages and actions still verify the session.
 */
export function decideRouteAccess({
  pathname,
  search,
  isSignedIn,
}: {
  pathname: string
  search: string
  isSignedIn: boolean
}): ProxyDecision {
  const access = getRouteAccess(pathname)

  if (access === "protected" && !isSignedIn) {
    return { type: "redirect", to: buildSignInPath(`${pathname}${search}`) }
  }
  if (access === "guest-only" && isSignedIn) {
    return { type: "redirect", to: DEFAULT_SIGNED_IN_PATH }
  }
  return { type: "continue" }
}
