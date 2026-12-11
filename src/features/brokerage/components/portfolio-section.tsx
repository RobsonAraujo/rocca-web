import "server-only"

import { unstable_rethrow } from "next/navigation"

import { CONNECT_RESULT_PARAM } from "../callback"
import { toLogDetails } from "../errors"
import { getPortfolioForCurrentUser } from "../get-portfolio"
import { isSyncing } from "../portfolio-summary"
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
 * `searchParams` says the user just came back from connecting, when SnapTrade
 * may not list the new connection yet. `aside` sits beside the portfolio
 * once there is one (see PortfolioView). `emptySteps={false}`: with no
 * brokerage yet, leave the next steps to the page.
 */
export async function PortfolioSection({
  searchParams,
  aside,
  emptySteps = true,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  aside?: React.ReactNode
  emptySteps?: boolean
}) {
  const justConnected =
    (await searchParams)[CONNECT_RESULT_PARAM] === "connected"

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
  if (state.status === "not_connected") {
    return (
      <PortfolioEmpty
        waitingFor={justConnected ? { since: state.eventsVersion } : null}
        steps={emptySteps}
      />
    )
  }
  return (
    <PortfolioView
      portfolio={state.portfolio}
      syncing={isSyncing(state.portfolio, new Date())}
      eventsVersion={state.eventsVersion}
      aside={aside}
    />
  )
}
