import "server-only"

import { unstable_rethrow } from "next/navigation"

import { toLogDetails } from "../errors"
import { getPortfolioForCurrentUser } from "../get-portfolio"
import type { PortfolioState } from "../types"

import {
  PortfolioEmpty,
  PortfolioLoadError,
  PortfolioUnavailable,
} from "./portfolio-states"
import { PortfolioView } from "./portfolio-view"

/**
 * The dashboard's portfolio, read live. Render it inside <Suspense>: it waits
 * on the provider. A failure shows a notice here instead of breaking the page.
 */
export async function PortfolioSection() {
  let state: PortfolioState
  try {
    state = await getPortfolioForCurrentUser()
  } catch (error) {
    // Lets Next's own signals through (e.g. the redirect to sign-in).
    unstable_rethrow(error)
    console.error(
      "[brokerage] Couldn't load the portfolio",
      toLogDetails(error),
    )
    return <PortfolioLoadError />
  }

  if (state.status === "unavailable") return <PortfolioUnavailable />
  if (state.status === "not_connected") return <PortfolioEmpty />
  return <PortfolioView portfolio={state.portfolio} />
}
