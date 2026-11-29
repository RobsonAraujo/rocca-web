import "server-only"

import { getCurrentUser } from "@/lib/auth/session"

import { getBrokerageDeps } from "./dependencies"
import { getEventsVersion, getPortfolio } from "./service"
import type { PortfolioState } from "./types"

/**
 * The signed-in user's portfolio, read live from the provider on every
 * render (never cached on the server: SnapTrade's terms forbid storing
 * market data). Provider errors are thrown.
 *
 * The events version is read first: an event that lands while the portfolio
 * loads then shows up as a newer version and triggers one more refresh,
 * instead of being missed.
 */
export async function getPortfolioForCurrentUser(): Promise<PortfolioState> {
  const user = await getCurrentUser()
  const deps = getBrokerageDeps()
  if (!deps) return { status: "unavailable" }

  const eventsVersion = await getEventsVersion(user.id, deps)
  const result = await getPortfolio(user.id, deps)
  return { ...result, eventsVersion }
}
