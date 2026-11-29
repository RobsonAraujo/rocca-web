import "server-only"

import { cacheLife, cacheTag } from "next/cache"

import { getCurrentUser } from "@/lib/auth/session"

import { PORTFOLIO_CACHE_TAG } from "./constants"
import { getBrokerageDeps } from "./dependencies"
import { getPortfolio } from "./service"
import type { PortfolioState } from "./types"

/**
 * The signed-in user's portfolio, read live from the provider.
 * `use cache: private` keeps it only in this browser, for a few minutes, so
 * moving around the app doesn't call SnapTrade every time. It's never put in
 * a server cache: SnapTrade's terms forbid storing market data. Provider
 * errors are thrown, so a failure is never cached.
 */
export async function getPortfolioForCurrentUser(): Promise<PortfolioState> {
  "use cache: private"
  cacheLife("minutes")
  cacheTag(PORTFOLIO_CACHE_TAG)

  const user = await getCurrentUser()
  const deps = getBrokerageDeps()
  if (!deps) return { status: "unavailable" }
  return getPortfolio(user.id, deps)
}
