import "server-only"

import { routes } from "@/config/routes"
import { buildSignInPath } from "@/lib/auth/redirect"
import { getCurrentUser, verifySession } from "@/lib/auth/session"

import { dashboardPathFor, readPortalReturn } from "./callback"
import { getBrokerageDeps } from "./dependencies"
import { toLogDetails } from "./errors"
import { currentTermsFor, hasAcceptedCurrentTerms } from "./service"
import type { ConnectBrokerageState } from "./types"

export { PortfolioSection } from "./components/portfolio-section"

/* What app/ calls on the server. Client-safe pieces are in ./index.ts. */

/** For the connect page: whether connections are on and the terms were accepted. */
export async function getConnectBrokerageState(): Promise<ConnectBrokerageState> {
  const user = await getCurrentUser()
  const deps = getBrokerageDeps()
  if (!deps) return { status: "unavailable" }

  return {
    status: "ready",
    hasAcceptedTerms: await hasAcceptedCurrentTerms(user.id, deps),
    termsUrl: currentTermsFor(deps).url,
  }
}

/**
 * For the route SnapTrade's portal returns to. Returns the path to redirect
 * to and never throws.
 */
export async function handleBrokerageCallback(
  params: URLSearchParams,
): Promise<string> {
  try {
    const user = await verifySession()
    if (!user) return buildSignInPath(routes.dashboard)
  } catch (error) {
    console.error("[brokerage] Couldn't check the session", toLogDetails(error))
    return dashboardPathFor("failed")
  }

  const { result, errorCode } = readPortalReturn(params)
  if (result === "failed") {
    console.warn("[brokerage] The connection portal returned an error", {
      code: errorCode,
    })
  }
  return dashboardPathFor(result)
}
