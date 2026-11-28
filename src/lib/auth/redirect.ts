import {
  DEFAULT_SIGNED_IN_PATH,
  PROTECTED_PATH_PREFIXES,
  routes,
} from "@/config/routes"

const MAX_REDIRECT_LENGTH = 2048
// Any origin works: it only anchors relative paths so URL can parse them.
const PARSE_BASE = "http://rocca.invalid"

export function isPathUnder(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

/**
 * Turns an untrusted `next` value (query string, form field) into a path we
 * can redirect to. Only same-origin paths inside the app are allowed;
 * anything else (`//evil.com`, `/\evil.com`, `https://...`, auth pages)
 * falls back to the dashboard. Prevents open redirects.
 */
export function getSafeRedirectPath(
  value: unknown,
  fallback: string = DEFAULT_SIGNED_IN_PATH,
): string {
  if (typeof value !== "string") return fallback
  if (value.length === 0 || value.length > MAX_REDIRECT_LENGTH) return fallback
  // Must be a root-relative path. Browsers treat `//` and `\` as a new host.
  if (!value.startsWith("/") || value.startsWith("//")) return fallback
  // Backslashes, whitespace and control characters have no place in a path.
  if (/[\\\s\p{Cc}]/u.test(value)) return fallback

  let url: URL
  try {
    url = new URL(value, PARSE_BASE)
  } catch {
    return fallback
  }
  if (url.origin !== PARSE_BASE) return fallback

  const isAppPath = PROTECTED_PATH_PREFIXES.some((prefix) =>
    isPathUnder(url.pathname, prefix),
  )
  if (!isAppPath) return fallback

  return `${url.pathname}${url.search}${url.hash}`
}

/** The sign-in URL, carrying where to return after signing in. */
export function buildSignInPath(next?: string) {
  if (!next) return routes.signIn
  const safeNext = getSafeRedirectPath(next, "")
  if (!safeNext || safeNext === DEFAULT_SIGNED_IN_PATH) return routes.signIn
  return `${routes.signIn}?next=${encodeURIComponent(safeNext)}`
}
