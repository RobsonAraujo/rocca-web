import "server-only"

import type { ServerEnv } from "@/lib/env"

import { createRoccaEngine } from "./rocca-engine"
import type { PortfolioEngine } from "./types"

/**
 * The portfolio engine from the env, or null when ROCCA_ENGINE_URL isn't set
 * (the pages then say proposals are unavailable). Swapping engines needs no
 * change outside this folder.
 */
export function getPortfolioEngine(
  env: Pick<ServerEnv, "ROCCA_ENGINE_URL" | "ROCCA_ENGINE_API_KEY">,
): PortfolioEngine | null {
  if (!env.ROCCA_ENGINE_URL) return null
  return createRoccaEngine({
    baseUrl: env.ROCCA_ENGINE_URL,
    apiKey: env.ROCCA_ENGINE_API_KEY,
  })
}
