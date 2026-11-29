import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { verifySession } from "@/lib/auth/session"
import { clearSupabaseAuthCookies } from "@/lib/supabase/server"

import {
  forgotPasswordAction,
  googleSignInAction,
  resetPasswordAction,
  signInAction,
  signOutAction,
  signUpAction,
} from "../actions"
import { getAuthGateway } from "../gateway"
import type { AuthGateway } from "../gateway/types"
import { createFakeAuthGateway, testUserId } from "./test-utils"
import { initialAuthFormState } from "../types"

// redirect() works by throwing; the fake does the same so code after it never runs.
const { RedirectSignal } = vi.hoisted(() => ({
  RedirectSignal: class RedirectSignal extends Error {
    constructor(readonly url: string) {
      super(`redirect ${url}`)
    }
  },
}))

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new RedirectSignal(url)
  }),
}))
vi.mock("../gateway", () => ({ getAuthGateway: vi.fn() }))
vi.mock("@/lib/auth/session", () => ({ verifySession: vi.fn() }))
vi.mock("@/lib/supabase/server", () => ({
  clearSupabaseAuthCookies: vi.fn(),
}))

const email = "maya@example.com"
const password = "correct-horse"

function formData(fields: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

function useGateway(overrides: Partial<AuthGateway> = {}) {
  const gateway = createFakeAuthGateway(overrides)
  vi.mocked(getAuthGateway).mockResolvedValue(gateway)
  return gateway
}

async function redirectOf(run: () => Promise<unknown>) {
  try {
    await run()
  } catch (error) {
    if (error instanceof RedirectSignal) return error.url
    throw error
  }
  throw new Error("Expected a redirect")
}

let consoleError: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  // Whatever an action logs, it never includes the email or the password.
  const logged = consoleError.mock.calls.flat().map(String).join(" ")
  expect(logged).not.toContain(email)
  expect(logged).not.toContain(password)
})

describe("signInAction", () => {
  it("rejects invalid input before reaching the provider", async () => {
    const gateway = useGateway()
    const state = await signInAction(
      initialAuthFormState,
      formData({ email: "not-an-email", password }),
    )
    expect(state).toMatchObject({ status: "error", field: "email" })
    expect(gateway.signInWithPassword).not.toHaveBeenCalled()
  })

  it("explains wrong credentials and keeps the email, never the password", async () => {
    useGateway({
      signInWithPassword: async () => ({
        ok: false,
        reason: "invalid_credentials",
      }),
    })
    const state = await signInAction(
      initialAuthFormState,
      formData({ email, password }),
    )
    expect(state).toEqual({
      status: "error",
      message: "Email or password is incorrect.",
      field: undefined,
      values: { email },
    })
  })

  it("passes the CAPTCHA token from the form to the provider", async () => {
    const gateway = useGateway({
      signInWithPassword: vi.fn(async () => ({
        ok: false as const,
        reason: "captcha_failed" as const,
      })),
    })
    const state = await signInAction(
      initialAuthFormState,
      formData({ email, password, "cf-turnstile-response": "turnstile-token" }),
    )
    expect(gateway.signInWithPassword).toHaveBeenCalledWith(
      expect.objectContaining({ captchaToken: "turnstile-token" }),
    )
    expect(state).toMatchObject({
      status: "error",
      message: expect.stringContaining("security check"),
    })
  })

  it("opens the requested page inside the app after signing in", async () => {
    useGateway()
    await expect(
      redirectOf(() =>
        signInAction(
          initialAuthFormState,
          formData({ email, password, next: "/dashboard/settings" }),
        ),
      ),
    ).resolves.toBe("/dashboard/settings")
  })

  it("never follows an off-site next", async () => {
    useGateway()
    await expect(
      redirectOf(() =>
        signInAction(
          initialAuthFormState,
          formData({ email, password, next: "https://evil.com" }),
        ),
      ),
    ).resolves.toBe("/dashboard")
  })

  it("shows a generic error and logs when the provider fails", async () => {
    useGateway({
      signInWithPassword: async () => {
        throw new Error("Supabase Auth request failed")
      },
    })
    const state = await signInAction(
      initialAuthFormState,
      formData({ email, password }),
    )
    expect(state).toMatchObject({
      status: "error",
      message: "Something went wrong on our side. Please try again.",
    })
    expect(consoleError).toHaveBeenCalledWith(
      "[auth] Sign-in failed",
      expect.any(Error),
    )
  })
})

describe("signUpAction", () => {
  const fields = { fullName: "Maya Chen", email, password }

  it("asks to check the inbox", async () => {
    useGateway()
    await expect(
      signUpAction(initialAuthFormState, formData(fields)),
    ).resolves.toEqual({
      status: "success",
      message: expect.stringContaining("Check your inbox"),
    })
  })

  it("answers an existing email the same way", async () => {
    useGateway({
      signUp: async () => ({ ok: false, reason: "account_exists" }),
    })
    await expect(
      signUpAction(initialAuthFormState, formData(fields)),
    ).resolves.toMatchObject({ status: "success" })
  })

  it("puts a weak password error on the password field", async () => {
    useGateway({ signUp: async () => ({ ok: false, reason: "weak_password" }) })
    await expect(
      signUpAction(initialAuthFormState, formData(fields)),
    ).resolves.toMatchObject({ status: "error", field: "password" })
  })
})

describe("googleSignInAction", () => {
  it("sends the visitor to the provider", async () => {
    useGateway()
    await expect(
      redirectOf(() => googleSignInAction(initialAuthFormState, formData({}))),
    ).resolves.toMatch(/^https:\/\/accounts\.google\.com\//)
  })

  it("explains a failure to start", async () => {
    useGateway({
      startOAuthSignIn: async () => {
        throw new Error("down")
      },
    })
    await expect(
      googleSignInAction(initialAuthFormState, formData({})),
    ).resolves.toMatchObject({
      status: "error",
      message: "We couldn't sign you in with Google. Please try again.",
    })
  })
})

describe("forgotPasswordAction", () => {
  it("gives the same answer for any valid email", async () => {
    useGateway()
    await expect(
      forgotPasswordAction(
        initialAuthFormState,
        formData({ email: "nobody@example.com" }),
      ),
    ).resolves.toMatchObject({ status: "success" })
  })
})

describe("resetPasswordAction", () => {
  const fields = { password: "new-password", confirmPassword: "new-password" }

  it("refuses without a session", async () => {
    const gateway = useGateway()
    vi.mocked(verifySession).mockResolvedValue(null)
    await expect(
      resetPasswordAction(initialAuthFormState, formData(fields)),
    ).resolves.toMatchObject({
      status: "error",
      message: expect.stringContaining("expired"),
    })
    expect(gateway.updatePassword).not.toHaveBeenCalled()
  })

  it("refuses a session that didn't come from the email link", async () => {
    const gateway = useGateway()
    vi.mocked(verifySession).mockResolvedValue({
      id: testUserId,
      email,
      emailLinkSignInAt: null,
    })
    await expect(
      resetPasswordAction(initialAuthFormState, formData(fields)),
    ).resolves.toMatchObject({
      status: "error",
      message: expect.stringContaining("new reset link"),
    })
    expect(gateway.updatePassword).not.toHaveBeenCalled()
  })

  it("updates the password from a fresh reset link and opens the app", async () => {
    useGateway()
    vi.mocked(verifySession).mockResolvedValue({
      id: testUserId,
      email,
      emailLinkSignInAt: Date.now() / 1000 - 60,
    })
    await expect(
      redirectOf(() =>
        resetPasswordAction(initialAuthFormState, formData(fields)),
      ),
    ).resolves.toBe("/dashboard")
  })

  it("rejects passwords that don't match", async () => {
    useGateway()
    await expect(
      resetPasswordAction(
        initialAuthFormState,
        formData({ password: "new-password", confirmPassword: "other-one" }),
      ),
    ).resolves.toMatchObject({ status: "error", field: "confirmPassword" })
  })
})

describe("signOutAction", () => {
  it("signs out and goes to sign-in", async () => {
    useGateway()
    await expect(redirectOf(() => signOutAction())).resolves.toBe("/sign-in")
    expect(clearSupabaseAuthCookies).not.toHaveBeenCalled()
  })

  it("still clears this device's session when the provider is down", async () => {
    useGateway({
      signOut: async () => {
        throw new Error("down")
      },
    })
    await expect(redirectOf(() => signOutAction())).resolves.toBe("/sign-in")
    expect(clearSupabaseAuthCookies).toHaveBeenCalled()
  })
})
