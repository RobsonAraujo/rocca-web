import "server-only"

import { after, connection } from "next/server"

import { routes } from "@/config/routes"
import { buildSignInPath } from "@/lib/auth/redirect"
import { getCurrentUser, verifySession } from "@/lib/auth/session"

import { dashboardPathFor, readPortalReturn } from "./callback"
import { getBrokerageDeps } from "./dependencies"
import { toLogDetails } from "./errors"
import { readLivePortfolio } from "./get-portfolio"
import { BrokerageProviderError } from "./providers/types"
import {
  currentTermsFor,
  getEventsVersion,
  hasAcceptedCurrentTerms,
  pruneOldEvents,
  recordWebhookEvent,
} from "./service"
import type { ConnectBrokerageState, Portfolio } from "./types"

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

/**
 * For other features' server code (check-ups, AI answers): `userId`'s
 * portfolio, read live from the provider. Never stored (docs/snaptrade-rules.md,
 * rule 2); within one render it's the same read as the dashboard's (see
 * `readLivePortfolio`). The caller checks the session first. Provider errors
 * are thrown.
 */
export async function readPortfolio(
  userId: string,
): Promise<
  | { status: "unavailable" }
  | { status: "not_connected" }
  | { status: "ok"; portfolio: Portfolio }
> {
  const state = await readLivePortfolio(userId)
  if (state.status === "ok") return { status: "ok", portfolio: state.portfolio }
  return { status: state.status }
}

/** SnapTrade's payloads are a few hundred bytes; anything far bigger is not theirs. */
const MAX_WEBHOOK_BYTES = 64 * 1024

/**
 * For SnapTrade's webhook (POST /api/webhooks/snaptrade, a public endpoint).
 * Verifies the signature, stores the event and answers fast. A non-2xx answer
 * makes SnapTrade retry, so only our own failures get one; anything we choose
 * to drop is acknowledged with 200. Never logs the payload.
 */
export async function handleSnapTradeWebhook(
  request: Request,
): Promise<Response> {
  const deps = getBrokerageDeps()
  if (!deps) return jsonResponse({ error: "unavailable" }, 503)

  if (Number(request.headers.get("content-length") ?? 0) > MAX_WEBHOOK_BYTES) {
    return jsonResponse({ error: "too_large" }, 413)
  }
  const body = await request.text()
  if (Buffer.byteLength(body) > MAX_WEBHOOK_BYTES) {
    return jsonResponse({ error: "too_large" }, 413)
  }

  let event
  try {
    event = deps.provider.parseWebhook(body, request.headers.get("signature"))
  } catch (error) {
    if (
      error instanceof BrokerageProviderError &&
      error.kind === "unauthorized"
    ) {
      console.warn("[brokerage] Rejected a webhook with a bad signature")
      return jsonResponse({ error: "invalid_signature" }, 401)
    }
    console.warn(
      "[brokerage] Rejected an unreadable webhook",
      toLogDetails(error),
    )
    return jsonResponse({ error: "invalid_payload" }, 400)
  }

  try {
    const now = new Date()
    const result = await recordWebhookEvent(event, deps, now)
    if (result.status === "recorded") {
      after(async () => {
        try {
          await pruneOldEvents(result.userId, deps, now)
        } catch (error) {
          console.warn(
            "[brokerage] Couldn't prune old events",
            toLogDetails(error),
          )
        }
      })
    }
    return jsonResponse({ received: true }, 200)
  } catch (error) {
    console.error("[brokerage] Couldn't store a webhook event", {
      eventType: event.eventType,
      ...toLogDetails(error),
    })
    return jsonResponse({ error: "internal" }, 500)
  }
}

/**
 * For the dashboard's polling (GET /dashboard/brokerages/status): the latest
 * event marker for the signed-in user. Reads our database only, never
 * SnapTrade, so polling costs nothing against their rate limit.
 */
export async function handleBrokerageStatus(): Promise<Response> {
  // Per request, never prerendered: stops the build here instead of letting
  // the session read below fail inside the try.
  await connection()
  try {
    const user = await verifySession()
    if (!user) return jsonResponse({ error: "unauthorized" }, 401)

    const deps = getBrokerageDeps()
    if (!deps) return jsonResponse({ error: "unavailable" }, 503)

    return jsonResponse({ version: await getEventsVersion(user.id, deps) }, 200)
  } catch (error) {
    console.error(
      "[brokerage] Couldn't read the events status",
      toLogDetails(error),
    )
    return jsonResponse({ error: "internal" }, 500)
  }
}

function jsonResponse(body: unknown, status: number) {
  // Per-user and changing every few seconds: never cached anywhere.
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  })
}
