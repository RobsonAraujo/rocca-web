import "server-only"

import { cache } from "react"

import { getCurrentUser } from "@/lib/auth/session"

import { getBrokerageDeps } from "./dependencies"
import { getEventsVersion, getPortfolio } from "./service"
import type { PortfolioState } from "./types"

/**
 * `userId`'s portfolio, read live from the provider (never cached on the
 * server: SnapTrade's terms forbid storing market data). Provider errors
 * are thrown.
 *
 * Shared for one render only (React's `cache`), so the home's portfolio and
 * its check-up read SnapTrade once between them. Nothing outlives the
 * request; outside a render (route handlers) every call reads again.
 *
 * The events version is read first: an event that lands while the portfolio
 * loads then shows up as a newer version and triggers one more refresh,
 * instead of being missed.
 */
export const readLivePortfolio = cache(
  async (userId: string): Promise<PortfolioState> => {
    const deps = getBrokerageDeps()
    if (!deps) return { status: "unavailable" }

    const eventsVersion = await getEventsVersion(userId, deps)
    const result = await getPortfolio(userId, deps)
    return { ...result, eventsVersion }
  },
)

/** The signed-in user's portfolio, for rendering. See `readLivePortfolio`. */
export async function getPortfolioForCurrentUser(): Promise<PortfolioState> {
  const user = await getCurrentUser()
  return readLivePortfolio(user.id)
}
