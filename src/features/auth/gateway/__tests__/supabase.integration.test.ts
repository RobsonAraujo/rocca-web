import { afterAll, beforeAll, describe, expect, it } from "vitest"

import {
  assertLocalSupabase,
  createAdminClient,
  createPublishableClient,
  createRunId,
  isLocalSupabase,
} from "@test/integration/local-supabase"

import { SupabaseAuthGateway } from "../supabase"

/**
 * Runs against the LOCAL Supabase Auth (GoTrue). Confirms the error codes we
 * map in ./supabase.ts are the ones the real server returns, with the same
 * settings as supabase/config.toml (confirmations on, 8-character minimum).
 */

const runId = createRunId()
const password = `it-${runId}-Pa55word`
const confirmedEmail = `it-${runId}-confirmed@example.com`
const redirect = "http://localhost:3000/auth/confirm"

function gateway() {
  return new SupabaseAuthGateway(createPublishableClient())
}

async function deleteRunUsers() {
  const admin = createAdminClient()
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 })
  for (const user of data.users) {
    if (user.email?.startsWith(`it-${runId}`)) {
      await admin.auth.admin.deleteUser(user.id)
    }
  }
}

describe("SupabaseAuthGateway on the local Supabase", () => {
  beforeAll(async () => {
    assertLocalSupabase()
    const { error } = await createAdminClient().auth.admin.createUser({
      email: confirmedEmail,
      password,
      email_confirm: true,
    })
    if (error) throw error
  })

  afterAll(async () => {
    if (isLocalSupabase()) await deleteRunUsers()
  })

  it("signs in a confirmed user", async () => {
    await expect(
      gateway().signInWithPassword({ email: confirmedEmail, password }),
    ).resolves.toEqual({ ok: true })
  })

  it("rejects a wrong password as invalid credentials", async () => {
    await expect(
      gateway().signInWithPassword({
        email: confirmedEmail,
        password: "wrong-password",
      }),
    ).resolves.toEqual({ ok: false, reason: "invalid_credentials" })
  })

  it("gives an unknown email the same answer as a wrong password", async () => {
    await expect(
      gateway().signInWithPassword({
        email: `it-${runId}-nobody@example.com`,
        password,
      }),
    ).resolves.toEqual({ ok: false, reason: "invalid_credentials" })
  })

  it("signs up without a session until the email is confirmed", async () => {
    const email = `it-${runId}-new@example.com`
    await expect(
      gateway().signUp({
        email,
        password,
        fullName: "New",
        emailRedirectTo: redirect,
      }),
    ).resolves.toEqual({ ok: true, signedIn: false })

    await expect(
      gateway().signInWithPassword({ email, password }),
    ).resolves.toEqual({ ok: false, reason: "email_not_confirmed" })
  })

  it("reports a sign-up for an existing email (the service hides it)", async () => {
    await expect(
      gateway().signUp({
        email: confirmedEmail,
        password,
        fullName: "Someone else",
        emailRedirectTo: redirect,
      }),
    ).resolves.toEqual({ ok: false, reason: "account_exists" })
  })

  it("rejects a password under the configured minimum", async () => {
    await expect(
      gateway().signUp({
        email: `it-${runId}-short@example.com`,
        password: "short1",
        fullName: "Short",
        emailRedirectTo: redirect,
      }),
    ).resolves.toEqual({ ok: false, reason: "weak_password" })
  })

  it("accepts a reset request for an email with no account", async () => {
    await expect(
      gateway().requestPasswordReset({
        email: `it-${runId}-ghost@example.com`,
        redirectTo: redirect,
      }),
    ).resolves.toEqual({ ok: true })
  })

  it("rejects a forged email link", async () => {
    await expect(
      gateway().verifyEmailLink({
        tokenHash: "not-a-real-token",
        type: "email",
      }),
    ).resolves.toEqual({ ok: false, reason: "invalid_link" })
  })

  it("rejects an OAuth code without its verifier", async () => {
    await expect(
      gateway().exchangeOAuthCode("not-a-real-code"),
    ).resolves.toEqual({ ok: false, reason: "invalid_link" })
  })

  it("refuses to change a password without a session", async () => {
    await expect(gateway().updatePassword("another-Pa55word")).resolves.toEqual(
      {
        ok: false,
        reason: "no_session",
      },
    )
  })
})
