"use server"

import { redirect } from "next/navigation"

import { DEFAULT_SIGNED_IN_PATH, routes } from "@/config/routes"
import { siteConfig } from "@/config/site"
import { getSafeRedirectPath } from "@/lib/auth/redirect"
import { verifySession } from "@/lib/auth/session"
import { clearSupabaseAuthCookies } from "@/lib/supabase/server"

import { AUTH_FIELDS } from "./constants"
import { authContent } from "./content"
import {
  failedState,
  invalidInputState,
  readText,
  unexpectedErrorState,
} from "./form-state"
import { getAuthGateway } from "./gateway"
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "./schema"
import * as auth from "./service"
import type { AuthFormState } from "./types"

/*
 * Public endpoints: anyone can POST to them, so every input is validated here
 * and nothing is trusted from the client. Unexpected errors are logged (no
 * emails, no passwords) and the client gets a generic message. redirect()
 * stays outside the try blocks: it works by throwing.
 */

/**
 * The visitor sees success either way (see the service). Logged so a
 * project-wide email cap doesn't go unnoticed.
 */
function warnEmailThrottled(label: string) {
  console.warn(`[auth] ${label}: email not sent, provider throttled it`)
}

async function attempt<T>(label: string, run: () => Promise<T>) {
  try {
    return await run()
  } catch (error) {
    console.error(`[auth] ${label} failed`, error)
    return null
  }
}

export async function signInAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = { email: readText(formData, AUTH_FIELDS.email) }
  const parsed = signInSchema.safeParse({
    email: values.email,
    password: readText(formData, AUTH_FIELDS.password),
    captchaToken: readText(formData, AUTH_FIELDS.captcha),
  })
  if (!parsed.success) return invalidInputState(parsed.error, values)

  const result = await attempt("Sign-in", async () =>
    auth.signIn(await getAuthGateway(), parsed.data),
  )
  if (!result) return unexpectedErrorState(values)
  if (result.status === "failed") return failedState(result.error, values)

  redirect(getSafeRedirectPath(formData.get(AUTH_FIELDS.next)))
}

export async function signUpAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = {
    fullName: readText(formData, AUTH_FIELDS.fullName),
    email: readText(formData, AUTH_FIELDS.email),
  }
  const parsed = signUpSchema.safeParse({
    ...values,
    password: readText(formData, AUTH_FIELDS.password),
    captchaToken: readText(formData, AUTH_FIELDS.captcha),
  })
  if (!parsed.success) return invalidInputState(parsed.error, values)

  const result = await attempt("Sign-up", async () =>
    auth.signUp(await getAuthGateway(), parsed.data, {
      siteUrl: siteConfig.url,
    }),
  )
  if (!result) return unexpectedErrorState(values)
  if (result.status === "failed") return failedState(result.error, values)
  if (result.status === "check_email") {
    if (result.emailThrottled) warnEmailThrottled("Sign-up")
    return { status: "success", message: authContent.signUp.checkEmail }
  }

  redirect(DEFAULT_SIGNED_IN_PATH)
}

export async function googleSignInAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const result = await attempt("Google sign-in", async () =>
    auth.startGoogleSignIn(await getAuthGateway(), {
      next: formData.get(AUTH_FIELDS.next),
      siteUrl: siteConfig.url,
    }),
  )
  if (!result) return failedState("oauth_failed", {})
  if (result.status === "failed") return failedState(result.error, {})

  redirect(result.url)
}

export async function forgotPasswordAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = { email: readText(formData, AUTH_FIELDS.email) }
  const parsed = forgotPasswordSchema.safeParse({
    ...values,
    captchaToken: readText(formData, AUTH_FIELDS.captcha),
  })
  if (!parsed.success) return invalidInputState(parsed.error, values)

  const result = await attempt("Password reset request", async () =>
    auth.requestPasswordReset(await getAuthGateway(), parsed.data, {
      siteUrl: siteConfig.url,
    }),
  )
  if (!result) return unexpectedErrorState(values)
  if (result.status === "failed") return failedState(result.error, values)
  if (result.emailThrottled) warnEmailThrottled("Password reset request")
  return { status: "success", message: authContent.forgotPassword.sent }
}

export async function resetPasswordAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: readText(formData, AUTH_FIELDS.password),
    confirmPassword: readText(formData, AUTH_FIELDS.confirmPassword),
  })
  if (!parsed.success) return invalidInputState(parsed.error, {})

  const result = await attempt("Password reset", async () =>
    auth.resetPassword(
      await getAuthGateway(),
      await verifySession(),
      parsed.data.password,
      { now: new Date() },
    ),
  )
  if (!result) return unexpectedErrorState({})
  if (result.status === "failed") return failedState(result.error, {})

  redirect(DEFAULT_SIGNED_IN_PATH)
}

export async function signOutAction(): Promise<void> {
  const result = await attempt("Sign-out", async () =>
    (await getAuthGateway()).signOut(),
  )
  // Signing out must always work on this device, even if Supabase is down.
  if (!result?.ok) await clearSupabaseAuthCookies()

  redirect(routes.signIn)
}
