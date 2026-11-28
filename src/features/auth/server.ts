import "server-only"

import { routes } from "@/config/routes"

import { getAuthGateway } from "./gateway"
import { completeEmailLink, completeOAuthSignIn } from "./service"

/*
 * What the /auth/* route handlers call. Each returns the path to redirect
 * to and never throws: an outage lands on sign-in with a generic message.
 */

export async function handleOAuthCallback(params: URLSearchParams) {
  try {
    return await completeOAuthSignIn(await getAuthGateway(), {
      code: params.get("code"),
      next: params.get("next"),
    })
  } catch (error) {
    console.error("[auth] OAuth callback failed", error)
    return `${routes.signIn}?error=oauth_failed`
  }
}

export async function handleEmailLink(params: URLSearchParams) {
  try {
    return await completeEmailLink(await getAuthGateway(), {
      tokenHash: params.get("token_hash"),
      type: params.get("type"),
    })
  } catch (error) {
    console.error("[auth] Email link failed", error)
    return `${routes.signIn}?error=link_expired`
  }
}
