import "server-only"

import { readPortfolio } from "@/features/brokerage/server"
import { getServerEnv } from "@/lib/env"

import { getPortfolioEngine } from "./providers"
import { getPlanRepository } from "./repository"
import type { RebalanceDeps } from "./service"

/**
 * What the service needs, built per request (the plan repository carries
 * the user's session). Null when the engine isn't configured: callers show
 * "unavailable".
 */
export async function getRebalanceDeps(): Promise<RebalanceDeps | null> {
  const engine = getPortfolioEngine(getServerEnv())
  if (!engine) return null
  return { readPortfolio, plans: await getPlanRepository(), engine }
}
