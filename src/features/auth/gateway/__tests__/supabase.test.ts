import {
  AuthApiError,
  AuthPKCECodeVerifierMissingError,
  AuthSessionMissingError,
} from "@supabase/supabase-js"
import { describe, expect, it, vi } from "vitest"

import {
  type AuthSupabaseClient,
  SupabaseAuthGateway,
  toAuthFailure,
} from "../supabase"

function apiError(code: string, status = 400) {
  return new AuthApiError("Auth error", status, code)
}

describe("toAuthFailure", () => {
  it.each([
    ["invalid_credentials", "invalid_credentials"],
    ["email_not_confirmed", "email_not_confirmed"],
    ["over_request_rate_limit", "rate_limited"],
    ["over_email_send_rate_limit", "email_rate_limited"],
    ["signup_disabled", "signup_disabled"],
    ["user_already_exists", "account_exists"],
    ["captcha_failed", "captcha_failed"],
    ["otp_expired", "invalid_link"],
    ["flow_state_expired", "invalid_link"],
    ["same_password", "same_password"],
    ["reauthentication_needed", "reauthentication_needed"],
  ])("maps %s to %s", (code, failure) => {
    expect(toAuthFailure(apiError(code))).toBe(failure)
  })

  it("maps client-side errors", () => {
    expect(toAuthFailure(new AuthSessionMissingError())).toBe("no_session")
    expect(toAuthFailure(new AuthPKCECodeVerifierMissingError())).toBe(
      "invalid_link",
    )
  })

  it("gives a generic code a meaning for one call only", () => {
    const error = apiError("validation_failed")
    expect(toAuthFailure(error)).toBeNull()
    expect(toAuthFailure(error, { validation_failed: "invalid_link" })).toBe(
      "invalid_link",
    )
  })

  it("returns null for anything unexpected", () => {
    expect(toAuthFailure(apiError("unexpected_failure", 500))).toBeNull()
    expect(toAuthFailure(new Error("network down"))).toBeNull()
    expect(toAuthFailure("oops")).toBeNull()
  })
})

function fakeAuth(auth: Partial<AuthSupabaseClient["auth"]>) {
  return { auth } as unknown as AuthSupabaseClient
}

describe("SupabaseAuthGateway", () => {
  it("reports an expected failure without throwing", async () => {
    const gateway = new SupabaseAuthGateway(
      fakeAuth({
        signInWithPassword: vi.fn().mockResolvedValue({
          data: { user: null, session: null },
          error: apiError("invalid_credentials"),
        }),
      }),
    )
    await expect(
      gateway.signInWithPassword({ email: "a@b.co", password: "x" }),
    ).resolves.toEqual({ ok: false, reason: "invalid_credentials" })
  })

  it("throws an unexpected failure with the original as the cause", async () => {
    const outage = apiError("unexpected_failure", 500)
    const gateway = new SupabaseAuthGateway(
      fakeAuth({
        signInWithPassword: vi.fn().mockResolvedValue({
          data: { user: null, session: null },
          error: outage,
        }),
      }),
    )
    await expect(
      gateway.signInWithPassword({ email: "a@b.co", password: "x" }),
    ).rejects.toMatchObject({ cause: outage })
  })

  it("sends the name as sign-up metadata and reports whether a session exists", async () => {
    const signUp = vi.fn().mockResolvedValue({
      data: { user: { id: "u1" }, session: null },
      error: null,
    })
    const gateway = new SupabaseAuthGateway(fakeAuth({ signUp }))

    await expect(
      gateway.signUp({
        email: "a@b.co",
        password: "correct-horse",
        fullName: "Maya",
        emailRedirectTo: "http://localhost:3000/auth/confirm",
      }),
    ).resolves.toEqual({ ok: true, signedIn: false })
    expect(signUp).toHaveBeenCalledWith({
      email: "a@b.co",
      password: "correct-horse",
      options: {
        data: { full_name: "Maya" },
        emailRedirectTo: "http://localhost:3000/auth/confirm",
      },
    })
  })

  it("starts Google without a browser redirect and returns its URL", async () => {
    const signInWithOAuth = vi.fn().mockResolvedValue({
      data: { provider: "google", url: "https://accounts.google.com/x" },
      error: null,
    })
    const gateway = new SupabaseAuthGateway(fakeAuth({ signInWithOAuth }))

    await expect(
      gateway.startOAuthSignIn({
        provider: "google",
        redirectTo: "http://localhost:3000/auth/callback",
      }),
    ).resolves.toEqual({ ok: true, url: "https://accounts.google.com/x" })
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: expect.objectContaining({
        redirectTo: "http://localhost:3000/auth/callback",
        skipBrowserRedirect: true,
      }),
    })
  })

  it("sends the CAPTCHA token with sign-in and password reset", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({
      data: { user: null, session: null },
      error: null,
    })
    const resetPasswordForEmail = vi.fn().mockResolvedValue({ error: null })
    const gateway = new SupabaseAuthGateway(
      fakeAuth({ signInWithPassword, resetPasswordForEmail }),
    )

    await gateway.signInWithPassword({
      email: "a@b.co",
      password: "x",
      captchaToken: "turnstile-token",
    })
    expect(signInWithPassword).toHaveBeenCalledWith({
      email: "a@b.co",
      password: "x",
      options: { captchaToken: "turnstile-token" },
    })

    await gateway.requestPasswordReset({
      email: "a@b.co",
      redirectTo: "http://localhost:3000/auth/confirm",
      captchaToken: "turnstile-token",
    })
    expect(resetPasswordForEmail).toHaveBeenCalledWith("a@b.co", {
      redirectTo: "http://localhost:3000/auth/confirm",
      captchaToken: "turnstile-token",
    })
  })

  it("signs out of this device only", async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null })
    const gateway = new SupabaseAuthGateway(fakeAuth({ signOut }))

    await expect(gateway.signOut()).resolves.toEqual({ ok: true })
    expect(signOut).toHaveBeenCalledWith({ scope: "local" })
  })
})
