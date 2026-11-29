import { describe, expect, it, vi } from "vitest"

import {
  completeEmailLink,
  completeOAuthSignIn,
  PASSWORD_RESET_WINDOW_SECONDS,
  requestPasswordReset,
  resetPassword,
  signIn,
  signUp,
  startGoogleSignIn,
} from "../service"
import { createFakeAuthGateway, testUserId } from "./test-utils"

const siteUrl = "http://localhost:3000"
const credentials = { email: "maya@example.com", password: "correct-horse" }
const now = new Date("2026-11-28T12:00:00Z")
const nowSeconds = now.getTime() / 1000
/** A session opened from the reset email two minutes ago. */
const recoverySession = {
  id: testUserId,
  email: "maya@example.com",
  emailLinkSignInAt: nowSeconds - 120,
}

describe("signIn", () => {
  it("signs in with valid credentials", async () => {
    const gateway = createFakeAuthGateway()
    await expect(signIn(gateway, credentials)).resolves.toEqual({
      status: "signed_in",
    })
    expect(gateway.signInWithPassword).toHaveBeenCalledWith(credentials)
  })

  it.each([
    "invalid_credentials",
    "email_not_confirmed",
    "rate_limited",
    "captcha_failed",
  ] as const)("explains %s", async (reason) => {
    const gateway = createFakeAuthGateway({
      signInWithPassword: async () => ({ ok: false, reason }),
    })
    await expect(signIn(gateway, credentials)).resolves.toEqual({
      status: "failed",
      error: reason,
    })
  })

  it("throws on a failure it can't explain", async () => {
    const gateway = createFakeAuthGateway({
      signInWithPassword: async () => ({ ok: false, reason: "same_password" }),
    })
    await expect(signIn(gateway, credentials)).rejects.toThrow(
      /Unexpected auth failure/,
    )
  })
})

describe("signUp", () => {
  const input = { ...credentials, fullName: "Maya Chen" }

  it("asks to confirm the email, with the confirm route as redirect", async () => {
    const gateway = createFakeAuthGateway()
    await expect(signUp(gateway, input, { siteUrl })).resolves.toEqual({
      status: "check_email",
    })
    expect(gateway.signUp).toHaveBeenCalledWith({
      ...input,
      emailRedirectTo: "http://localhost:3000/auth/confirm",
    })
  })

  it("gives an existing email the same answer as a new one", async () => {
    const gateway = createFakeAuthGateway({
      signUp: async () => ({ ok: false, reason: "account_exists" }),
    })
    await expect(signUp(gateway, input, { siteUrl })).resolves.toEqual({
      status: "check_email",
    })
  })

  it("answers a throttled confirmation email like a sent one", async () => {
    const gateway = createFakeAuthGateway({
      signUp: async () => ({ ok: false, reason: "email_rate_limited" }),
    })
    await expect(signUp(gateway, input, { siteUrl })).resolves.toEqual({
      status: "check_email",
      emailThrottled: true,
    })
  })

  it("signs in right away when confirmations are off", async () => {
    const gateway = createFakeAuthGateway({
      signUp: async () => ({ ok: true, signedIn: true }),
    })
    await expect(signUp(gateway, input, { siteUrl })).resolves.toEqual({
      status: "signed_in",
    })
  })

  it.each(["weak_password", "rate_limited", "signup_disabled"] as const)(
    "explains %s",
    async (reason) => {
      const gateway = createFakeAuthGateway({
        signUp: async () => ({ ok: false, reason }),
      })
      await expect(signUp(gateway, input, { siteUrl })).resolves.toEqual({
        status: "failed",
        error: reason,
      })
    },
  )
})

describe("requestPasswordReset", () => {
  it("answers the same whether or not the account exists", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      requestPasswordReset(
        gateway,
        { email: "nobody@example.com" },
        { siteUrl },
      ),
    ).resolves.toEqual({ status: "sent" })
    expect(gateway.requestPasswordReset).toHaveBeenCalledWith({
      email: "nobody@example.com",
      redirectTo: "http://localhost:3000/auth/confirm",
    })
  })

  it("hides an email throttle, which only registered addresses can hit", async () => {
    const gateway = createFakeAuthGateway({
      requestPasswordReset: async () => ({
        ok: false,
        reason: "email_rate_limited",
      }),
    })
    await expect(
      requestPasswordReset(gateway, { email: "maya@example.com" }, { siteUrl }),
    ).resolves.toEqual({ status: "sent", emailThrottled: true })
  })

  it("passes the CAPTCHA token along and explains a failed check", async () => {
    const gateway = createFakeAuthGateway({
      requestPasswordReset: vi.fn(async () => ({
        ok: false as const,
        reason: "captcha_failed" as const,
      })),
    })
    await expect(
      requestPasswordReset(
        gateway,
        { email: "maya@example.com", captchaToken: "turnstile-token" },
        { siteUrl },
      ),
    ).resolves.toEqual({ status: "failed", error: "captcha_failed" })
    expect(gateway.requestPasswordReset).toHaveBeenCalledWith(
      expect.objectContaining({ captchaToken: "turnstile-token" }),
    )
  })

  it("explains a per-client rate limit", async () => {
    const gateway = createFakeAuthGateway({
      requestPasswordReset: async () => ({ ok: false, reason: "rate_limited" }),
    })
    await expect(
      requestPasswordReset(gateway, { email: "maya@example.com" }, { siteUrl }),
    ).resolves.toEqual({ status: "failed", error: "rate_limited" })
  })
})

describe("resetPassword", () => {
  it("updates the password on a session opened from the reset email", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      resetPassword(gateway, recoverySession, "new-password", { now }),
    ).resolves.toEqual({ status: "updated" })
    expect(gateway.updatePassword).toHaveBeenCalledWith("new-password")
  })

  it("refuses without a session (expired or missing link)", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      resetPassword(gateway, null, "new-password", { now }),
    ).resolves.toEqual({ status: "failed", error: "link_expired" })
    expect(gateway.updatePassword).not.toHaveBeenCalled()
  })

  it("refuses a session that didn't come from an emailed link", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      resetPassword(
        gateway,
        { ...recoverySession, emailLinkSignInAt: null },
        "new-password",
        { now },
      ),
    ).resolves.toEqual({ status: "failed", error: "recovery_required" })
    expect(gateway.updatePassword).not.toHaveBeenCalled()
  })

  it("refuses once the reset window has passed", async () => {
    const gateway = createFakeAuthGateway()
    const openedAt = nowSeconds - PASSWORD_RESET_WINDOW_SECONDS - 1
    await expect(
      resetPassword(
        gateway,
        { ...recoverySession, emailLinkSignInAt: openedAt },
        "new-password",
        { now },
      ),
    ).resolves.toEqual({ status: "failed", error: "recovery_required" })
    expect(gateway.updatePassword).not.toHaveBeenCalled()
  })

  it("still allows it at the edge of the window", async () => {
    const gateway = createFakeAuthGateway()
    const openedAt = nowSeconds - PASSWORD_RESET_WINDOW_SECONDS
    await expect(
      resetPassword(
        gateway,
        { ...recoverySession, emailLinkSignInAt: openedAt },
        "new-password",
        { now },
      ),
    ).resolves.toEqual({ status: "updated" })
  })

  it("treats a session that vanished mid-way as an expired link", async () => {
    const gateway = createFakeAuthGateway({
      updatePassword: async () => ({ ok: false, reason: "no_session" }),
    })
    await expect(
      resetPassword(gateway, recoverySession, "new-password", { now }),
    ).resolves.toEqual({ status: "failed", error: "link_expired" })
  })

  it("explains reusing the current password", async () => {
    const gateway = createFakeAuthGateway({
      updatePassword: async () => ({ ok: false, reason: "same_password" }),
    })
    await expect(
      resetPassword(gateway, recoverySession, "new-password", { now }),
    ).resolves.toEqual({ status: "failed", error: "same_password" })
  })
})

describe("startGoogleSignIn", () => {
  it("sends Google back to our callback with a safe destination", async () => {
    const gateway = createFakeAuthGateway()
    const result = await startGoogleSignIn(gateway, {
      next: "/dashboard/settings",
      siteUrl,
    })
    expect(result).toEqual({
      status: "redirect",
      url: "https://accounts.google.com/o/oauth2/auth?client_id=test",
    })
    expect(gateway.startOAuthSignIn).toHaveBeenCalledWith({
      provider: "google",
      redirectTo:
        "http://localhost:3000/auth/callback?next=%2Fdashboard%2Fsettings",
    })
  })

  it("drops an unsafe destination before it reaches the provider", async () => {
    const gateway = createFakeAuthGateway()
    await startGoogleSignIn(gateway, { next: "https://evil.com", siteUrl })
    expect(gateway.startOAuthSignIn).toHaveBeenCalledWith({
      provider: "google",
      redirectTo: "http://localhost:3000/auth/callback?next=%2Fdashboard",
    })
  })
})

describe("completeOAuthSignIn", () => {
  it("lands on the safe destination after exchanging the code", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      completeOAuthSignIn(gateway, { code: "abc", next: "/dashboard/x" }),
    ).resolves.toBe("/dashboard/x")
    expect(gateway.exchangeOAuthCode).toHaveBeenCalledWith("abc")
  })

  it("never follows an unsafe destination", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      completeOAuthSignIn(gateway, { code: "abc", next: "//evil.com" }),
    ).resolves.toBe("/dashboard")
  })

  it("sends a missing or rejected code back to sign-in with an error", async () => {
    const rejecting = createFakeAuthGateway({
      exchangeOAuthCode: async () => ({ ok: false, reason: "invalid_link" }),
    })
    await expect(
      completeOAuthSignIn(rejecting, { code: "abc", next: null }),
    ).resolves.toBe("/sign-in?error=oauth_failed")
    await expect(
      completeOAuthSignIn(createFakeAuthGateway(), { code: null, next: null }),
    ).resolves.toBe("/sign-in?error=oauth_failed")
  })
})

describe("completeEmailLink", () => {
  it("opens the app after confirming a sign-up", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      completeEmailLink(gateway, { tokenHash: "hash", type: "email" }),
    ).resolves.toBe("/dashboard")
    expect(gateway.verifyEmailLink).toHaveBeenCalledWith({
      tokenHash: "hash",
      type: "email",
    })
  })

  it("opens reset password after verifying a recovery link", async () => {
    await expect(
      completeEmailLink(createFakeAuthGateway(), {
        tokenHash: "hash",
        type: "recovery",
      }),
    ).resolves.toBe("/reset-password")
  })

  it("rejects a link with a missing token or an unknown type", async () => {
    const gateway = createFakeAuthGateway()
    await expect(
      completeEmailLink(gateway, { tokenHash: null, type: "email" }),
    ).resolves.toBe("/sign-in?error=link_expired")
    await expect(
      completeEmailLink(gateway, { tokenHash: "hash", type: "magiclink" }),
    ).resolves.toBe("/sign-in?error=link_expired")
    expect(gateway.verifyEmailLink).not.toHaveBeenCalled()
  })

  it("explains an expired link where the visitor can get a new one", async () => {
    const gateway = createFakeAuthGateway({
      verifyEmailLink: async () => ({ ok: false, reason: "invalid_link" }),
    })
    await expect(
      completeEmailLink(gateway, { tokenHash: "hash", type: "email" }),
    ).resolves.toBe("/sign-in?error=link_expired")
    await expect(
      completeEmailLink(gateway, { tokenHash: "hash", type: "recovery" }),
    ).resolves.toBe("/forgot-password?error=link_expired")
  })
})
