import { DEFAULT_SIGNED_IN_PATH, routes } from "@/config/routes"
import type { SessionUser } from "@/lib/auth/claims"
import { getSafeRedirectPath } from "@/lib/auth/redirect"

import type { AuthFailure, AuthGateway, EmailLinkType } from "./gateway/types"
import type { ForgotPasswordInput, SignInInput, SignUpInput } from "./schema"
import type { AuthErrorKey } from "./types"

/**
 * Auth use cases, free of Next.js: the gateway and every URL come in as
 * arguments, so tests inject a fake. Each use case lists the failures it can
 * explain; any other one is a bug or an outage, so it throws.
 */

type Failed = { status: "failed"; error: AuthErrorKey }

/** Provider failures that map one-to-one onto a message for the user. */
type ExplainableFailure = AuthFailure & AuthErrorKey

function explain(
  reason: AuthFailure,
  expected: readonly ExplainableFailure[],
): Failed {
  const match = expected.find((failure) => failure === reason)
  if (match) return { status: "failed", error: match }
  throw new Error(`Unexpected auth failure: ${reason}`)
}

export async function signIn(
  gateway: AuthGateway,
  input: SignInInput,
): Promise<{ status: "signed_in" } | Failed> {
  const result = await gateway.signInWithPassword(input)
  if (result.ok) return { status: "signed_in" }
  return explain(result.reason, [
    "invalid_credentials",
    "email_not_confirmed",
    "rate_limited",
    "captcha_failed",
  ])
}

export async function signUp(
  gateway: AuthGateway,
  input: SignUpInput,
  { siteUrl }: { siteUrl: string },
): Promise<
  | { status: "signed_in" }
  | { status: "check_email"; emailThrottled?: true }
  | Failed
> {
  const result = await gateway.signUp({
    ...input,
    emailRedirectTo: `${siteUrl}${routes.authConfirm}`,
  })
  if (result.ok) {
    return { status: result.signedIn ? "signed_in" : "check_email" }
  }
  // Same answer as a new sign-up, so the form can't be used to find out who
  // has an account. An email throttle means one was just sent to this
  // address, which only happens if it has an account: answer the same too.
  if (result.reason === "account_exists") return { status: "check_email" }
  if (result.reason === "email_rate_limited") {
    return { status: "check_email", emailThrottled: true }
  }
  return explain(result.reason, [
    "weak_password",
    "rate_limited",
    "captcha_failed",
    "signup_disabled",
  ])
}

/** Always "sent" for any email: the answer never reveals whether an account exists. */
export async function requestPasswordReset(
  gateway: AuthGateway,
  input: ForgotPasswordInput,
  { siteUrl }: { siteUrl: string },
): Promise<{ status: "sent"; emailThrottled?: true } | Failed> {
  const result = await gateway.requestPasswordReset({
    email: input.email,
    // The email template links to /auth/confirm itself; this only has to be
    // on the redirect allow-list, or Supabase silently swaps in the site URL.
    redirectTo: `${siteUrl}${routes.authConfirm}`,
    captchaToken: input.captchaToken,
  })
  if (result.ok) return { status: "sent" }
  // Only addresses with an account get emails, so only they can be throttled:
  // "too many attempts" here would tell anyone which emails are registered.
  if (result.reason === "email_rate_limited") {
    return { status: "sent", emailThrottled: true }
  }
  return explain(result.reason, ["rate_limited", "captcha_failed"])
}

/** How long after opening a reset link the visitor may set a new password. */
export const PASSWORD_RESET_WINDOW_SECONDS = 15 * 60

function openedFromEmailLinkRecently(session: SessionUser, now: Date) {
  const openedAt = session.emailLinkSignInAt
  if (openedAt === null) return false
  return now.getTime() / 1000 - openedAt <= PASSWORD_RESET_WINDOW_SECONDS
}

/**
 * Sets a new password without asking for the current one. Only allowed on a
 * session opened from an emailed link in the last few minutes, so an old
 * session left open on a shared computer can't take over the account.
 */
export async function resetPassword(
  gateway: AuthGateway,
  session: SessionUser | null,
  password: string,
  { now }: { now: Date },
): Promise<{ status: "updated" } | Failed> {
  if (!session) return { status: "failed", error: "link_expired" }
  if (!openedFromEmailLinkRecently(session, now)) {
    return { status: "failed", error: "recovery_required" }
  }

  const result = await gateway.updatePassword(password)
  if (result.ok) return { status: "updated" }
  if (result.reason === "no_session") {
    return { status: "failed", error: "link_expired" }
  }
  return explain(result.reason, [
    "weak_password",
    "same_password",
    "reauthentication_needed",
    "rate_limited",
  ])
}

export async function startGoogleSignIn(
  gateway: AuthGateway,
  { next, siteUrl }: { next: unknown; siteUrl: string },
): Promise<{ status: "redirect"; url: string } | Failed> {
  const callback = new URL(routes.authCallback, siteUrl)
  callback.searchParams.set("next", getSafeRedirectPath(next))

  const result = await gateway.startOAuthSignIn({
    provider: "google",
    redirectTo: callback.toString(),
  })
  if (result.ok) return { status: "redirect", url: result.url }
  return explain(result.reason, ["rate_limited"])
}

function signInWithError(error: AuthErrorKey) {
  return `${routes.signIn}?error=${error}`
}

/**
 * Where the OAuth callback sends the visitor. Expected failures land on
 * sign-in with an error; unexpected ones throw, for the route to log.
 */
export async function completeOAuthSignIn(
  gateway: AuthGateway,
  { code, next }: { code: string | null; next: unknown },
): Promise<string> {
  if (!code) return signInWithError("oauth_failed")
  const result = await gateway.exchangeOAuthCode(code)
  return result.ok ? getSafeRedirectPath(next) : signInWithError("oauth_failed")
}

const EMAIL_LINK_TYPES: readonly EmailLinkType[] = ["email", "recovery"]

function isEmailLinkType(value: unknown): value is EmailLinkType {
  return EMAIL_LINK_TYPES.includes(value as EmailLinkType)
}

/** Where an email link sends the visitor after verifying its token. */
export async function completeEmailLink(
  gateway: AuthGateway,
  { tokenHash, type }: { tokenHash: string | null; type: string | null },
): Promise<string> {
  if (!tokenHash || !isEmailLinkType(type)) {
    return signInWithError("link_expired")
  }

  const result = await gateway.verifyEmailLink({ tokenHash, type })
  if (!result.ok) {
    return type === "recovery"
      ? `${routes.forgotPassword}?error=link_expired`
      : signInWithError("link_expired")
  }
  return type === "recovery" ? routes.resetPassword : DEFAULT_SIGNED_IN_PATH
}
