import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { toSessionUser } from "@/lib/auth/claims"
import {
  assertLocalSupabase,
  createAdminClient,
  createPublishableClient,
  createRunId,
  isLocalSupabase,
} from "@test/integration/local-supabase"
import {
  deleteEmailsTo,
  findLink,
  waitForEmail,
} from "@test/integration/mailpit"

import { SupabaseAuthGateway } from "../gateway/supabase"
import { completeEmailLink, resetPassword } from "../service"

/**
 * End to end on the LOCAL Supabase, minus the browser: the real emails
 * (supabase/templates), their links, the token checks our /auth/confirm
 * route runs, and the session claims the app relies on.
 */

const runId = createRunId()
const password = `it-${runId}-Pa55word`
const redirect = "http://localhost:3000/auth/confirm"
const siteUrl = "http://localhost:3000"

function gatewayWith(client = createPublishableClient()) {
  return { client, gateway: new SupabaseAuthGateway(client) }
}

async function claimsOf(client: ReturnType<typeof createPublishableClient>) {
  const { data, error } = await client.auth.getClaims()
  if (error) throw error
  return toSessionUser(data?.claims)
}

describe("email links on the local Supabase", () => {
  beforeAll(assertLocalSupabase)

  afterAll(async () => {
    if (!isLocalSupabase()) return
    const admin = createAdminClient()
    const { data } = await admin.auth.admin.listUsers({ perPage: 1000 })
    for (const user of data.users) {
      if (user.email?.startsWith(`it-${runId}`)) {
        await admin.auth.admin.deleteUser(user.id)
      }
    }
    await deleteEmailsTo(`it-${runId}`)
  })

  it("confirms a sign-up through the emailed link, once", async () => {
    const email = `it-${runId}-signup@example.com`
    await gatewayWith().gateway.signUp({
      email,
      password,
      fullName: "Flow Test",
      emailRedirectTo: redirect,
    })

    const message = await waitForEmail(email, "Confirm your Rocca account")
    const link = findLink(message.HTML, "/auth/confirm")
    // Built from site_url, never from a request header.
    expect(link.origin).toBe(siteUrl)
    expect(link.searchParams.get("type")).toBe("email")
    const tokenHash = link.searchParams.get("token_hash")
    expect(tokenHash).toBeTruthy()

    const visitor = gatewayWith()
    await expect(
      completeEmailLink(visitor.gateway, { tokenHash, type: "email" }),
    ).resolves.toBe("/dashboard")

    const user = await claimsOf(visitor.client)
    // Opened from the confirmation email, so it proves inbox control too.
    expect(user).toMatchObject({ email, emailLinkSignInAt: expect.any(Number) })

    // The profile came from the sign-up form's name.
    const { data: profile } = await createAdminClient()
      .from("profiles")
      .select("full_name")
      .eq("id", user?.id ?? "")
      .single()
    expect(profile).toEqual({ full_name: "Flow Test" })

    // A link works once: replaying it lands on the expired-link message.
    await expect(
      completeEmailLink(gatewayWith().gateway, { tokenHash, type: "email" }),
    ).resolves.toBe("/sign-in?error=link_expired")
  })

  it("resets a password through the emailed link, on a recovery session", async () => {
    const email = `it-${runId}-reset@example.com`
    const { error } = await createAdminClient().auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })
    if (error) throw error

    await gatewayWith().gateway.requestPasswordReset({
      email,
      redirectTo: redirect,
    })
    const message = await waitForEmail(email, "Reset your Rocca password")
    const link = findLink(message.HTML, "/auth/confirm")
    expect(link.origin).toBe(siteUrl)
    expect(link.searchParams.get("type")).toBe("recovery")

    const visitor = gatewayWith()
    await expect(
      completeEmailLink(visitor.gateway, {
        tokenHash: link.searchParams.get("token_hash"),
        type: "recovery",
      }),
    ).resolves.toBe("/reset-password")

    // The app only lets a recovery session set a new password.
    const session = await claimsOf(visitor.client)
    expect(session).toMatchObject({
      email,
      emailLinkSignInAt: expect.any(Number),
    })

    const newPassword = `it-${runId}-N3wPassword`
    await expect(
      resetPassword(visitor.gateway, session, newPassword, { now: new Date() }),
    ).resolves.toEqual({ status: "updated" })

    await expect(
      gatewayWith().gateway.signInWithPassword({ email, password }),
    ).resolves.toEqual({ ok: false, reason: "invalid_credentials" })
    await expect(
      gatewayWith().gateway.signInWithPassword({
        email,
        password: newPassword,
      }),
    ).resolves.toEqual({ ok: true })

    // The account owner hears about it, in case it wasn't them.
    await expect(
      waitForEmail(email, "Your Rocca password was changed"),
    ).resolves.toMatchObject({ Subject: "Your Rocca password was changed" })
  })

  it("doesn't treat a password sign-in as proof of inbox control", async () => {
    const email = `it-${runId}-regular@example.com`
    const { error } = await createAdminClient().auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })
    if (error) throw error

    const visitor = gatewayWith()
    await visitor.gateway.signInWithPassword({ email, password })
    const session = await claimsOf(visitor.client)
    expect(session).toMatchObject({ email, emailLinkSignInAt: null })

    // So the reset form refuses it, even with a valid session.
    await expect(
      resetPassword(visitor.gateway, session, `it-${runId}-Other1234`, {
        now: new Date(),
      }),
    ).resolves.toEqual({ status: "failed", error: "recovery_required" })
  })
})
