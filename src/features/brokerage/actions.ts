"use server"

import { redirect } from "next/navigation"

import { routes } from "@/config/routes"
import { siteConfig } from "@/config/site"
import { verifySession } from "@/lib/auth/session"

import { CONNECT_FIELDS } from "./constants"
import { brokerageContent as copy } from "./content"
import { getBrokerageDeps } from "./dependencies"
import { toLogDetails } from "./errors"
import { startConnectionSchema } from "./schema"
import { startConnection, type StartConnectionResult } from "./service"
import type { ConnectFormState } from "./types"

/*
 * Public endpoints: anyone can POST here, so the session is checked and every
 * field validated on the server. Errors are logged without secrets and the
 * client gets a generic message. redirect() stays outside the try: it throws.
 */

const errorState = (message: string): ConnectFormState => ({
  status: "error",
  message,
})

/**
 * Sends the user to SnapTrade's Connection Portal, after recording their
 * acceptance of SnapTrade's terms. Needs a per-user rate limit before
 * production: each connected user costs money (docs/snaptrade-rules.md).
 */
export async function startBrokerageConnectionAction(
  _previous: ConnectFormState,
  formData: FormData,
): Promise<ConnectFormState> {
  const user = await verifySession()
  if (!user) return errorState(copy.errors.signedOut)

  const parsed = startConnectionSchema.safeParse({
    agree: formData.get(CONNECT_FIELDS.agree),
    reconnect: formData.get(CONNECT_FIELDS.reconnect),
  })
  if (!parsed.success) return errorState(copy.errors.invalid)

  let result: StartConnectionResult
  try {
    const deps = getBrokerageDeps()
    if (!deps) return errorState(copy.errors.unavailable)

    result = await startConnection(
      {
        userId: user.id,
        agreedToTerms: parsed.data.agree === "on",
        redirectUrl: new URL(routes.brokerageCallback, siteConfig.url).href,
        reconnectConnectionId: parsed.data.reconnect,
      },
      deps,
    )
  } catch (error) {
    console.error(
      "[brokerage] Couldn't start a connection",
      toLogDetails(error),
    )
    return errorState(copy.errors.generic)
  }

  if (result.status === "consent_required") {
    return errorState(copy.errors.consentRequired)
  }
  if (result.status === "not_found") return errorState(copy.errors.notFound)

  redirect(result.url)
}
