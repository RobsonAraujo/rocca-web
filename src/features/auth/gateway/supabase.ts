import "server-only"

import {
  isAuthError,
  isAuthPKCECodeVerifierMissingError,
  isAuthSessionMissingError,
  isAuthWeakPasswordError,
  type SupabaseClient,
} from "@supabase/supabase-js"

import type {
  AuthFailure,
  AuthGateway,
  AuthResult,
  OAuthStartResult,
  SignUpResult,
} from "./types"

/** Only the part of the client this gateway uses, so tests can fake it. */
export type AuthSupabaseClient = Pick<SupabaseClient, "auth">

const FAILURES_BY_CODE: Partial<Record<string, AuthFailure>> = {
  invalid_credentials: "invalid_credentials",
  email_not_confirmed: "email_not_confirmed",
  weak_password: "weak_password",
  same_password: "same_password",
  over_request_rate_limit: "rate_limited",
  over_email_send_rate_limit: "email_rate_limited",
  captcha_failed: "captcha_failed",
  signup_disabled: "signup_disabled",
  email_provider_disabled: "signup_disabled",
  user_already_exists: "account_exists",
  email_exists: "account_exists",
  otp_expired: "invalid_link",
  flow_state_not_found: "invalid_link",
  flow_state_expired: "invalid_link",
  bad_code_verifier: "invalid_link",
  bad_oauth_state: "invalid_link",
  bad_oauth_callback: "invalid_link",
  session_not_found: "no_session",
  session_expired: "no_session",
  reauthentication_needed: "reauthentication_needed",
  reauthentication_not_valid: "reauthentication_needed",
}

type FailureOverrides = Partial<Record<string, AuthFailure>>

/**
 * Maps a Supabase Auth error to an expected failure, or null if unexpected.
 * `overrides` gives a generic code a meaning for one call only.
 */
export function toAuthFailure(
  error: unknown,
  overrides: FailureOverrides = {},
): AuthFailure | null {
  if (!isAuthError(error)) return null
  if (isAuthSessionMissingError(error)) return "no_session"
  if (isAuthPKCECodeVerifierMissingError(error)) return "invalid_link"
  if (isAuthWeakPasswordError(error)) return "weak_password"
  if (!error.code) return null
  return overrides[error.code] ?? FAILURES_BY_CODE[error.code] ?? null
}

function failureOrThrow(
  error: unknown,
  overrides?: FailureOverrides,
): { ok: false; reason: AuthFailure } {
  const reason = toAuthFailure(error, overrides)
  if (reason) return { ok: false, reason }
  throw new Error("Supabase Auth request failed", { cause: error })
}

function toResult(error: unknown, overrides?: FailureOverrides): AuthResult {
  return error ? failureOrThrow(error, overrides) : { ok: true }
}

/**
 * The Supabase Auth adapter. It receives the per-request client from
 * `createSupabaseServerClient()`, so every call reads and writes that
 * visitor's session cookies.
 */
export class SupabaseAuthGateway implements AuthGateway {
  constructor(private readonly client: AuthSupabaseClient) {}

  async signInWithPassword({
    email,
    password,
    captchaToken,
  }: {
    email: string
    password: string
    captchaToken?: string
  }) {
    const { error } = await this.client.auth.signInWithPassword({
      email,
      password,
      options: { captchaToken },
    })
    return toResult(error)
  }

  async signUp(input: {
    email: string
    password: string
    fullName: string
    emailRedirectTo: string
    captchaToken?: string
  }): Promise<SignUpResult> {
    const { data, error } = await this.client.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: { full_name: input.fullName },
        emailRedirectTo: input.emailRedirectTo,
        captchaToken: input.captchaToken,
      },
    })
    if (error) return failureOrThrow(error)
    // With confirmations on, there's no session until the email is confirmed.
    return { ok: true, signedIn: data.session !== null }
  }

  async startOAuthSignIn(input: {
    provider: "google"
    redirectTo: string
  }): Promise<OAuthStartResult> {
    const { data, error } = await this.client.auth.signInWithOAuth({
      provider: input.provider,
      options: {
        redirectTo: input.redirectTo,
        skipBrowserRedirect: true,
        // Lets people on a shared computer pick the right Google account.
        queryParams: { prompt: "select_account" },
      },
    })
    if (error) return failureOrThrow(error)
    if (!data.url) {
      throw new Error("Supabase Auth returned no OAuth URL")
    }
    return { ok: true, url: data.url }
  }

  async exchangeOAuthCode(code: string) {
    const { error } = await this.client.auth.exchangeCodeForSession(code)
    // A code without its PKCE verifier cookie (another browser, a replayed
    // callback) comes back as a generic validation error.
    return toResult(error, { validation_failed: "invalid_link" })
  }

  async verifyEmailLink(input: {
    tokenHash: string
    type: "email" | "recovery"
  }) {
    const { error } = await this.client.auth.verifyOtp({
      token_hash: input.tokenHash,
      type: input.type,
    })
    return toResult(error)
  }

  async requestPasswordReset(input: {
    email: string
    redirectTo: string
    captchaToken?: string
  }) {
    const { error } = await this.client.auth.resetPasswordForEmail(
      input.email,
      { redirectTo: input.redirectTo, captchaToken: input.captchaToken },
    )
    return toResult(error)
  }

  async updatePassword(password: string) {
    const { error } = await this.client.auth.updateUser({ password })
    return toResult(error)
  }

  async signOut() {
    // This device only. "Sign out everywhere" belongs in account settings.
    const { error } = await this.client.auth.signOut({ scope: "local" })
    return toResult(error)
  }
}
