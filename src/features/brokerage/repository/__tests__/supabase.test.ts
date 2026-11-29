import { describe, expect, it, vi } from "vitest"

import {
  CREDENTIALS_TABLE,
  SupabaseBrokerageRepository,
  type BrokerageSupabaseClient,
} from "../supabase"
import type { BrokerageCredential } from "../types"

const credential: BrokerageCredential = {
  userId: "user-1",
  provider: "snaptrade",
  providerUserId: "provider-user-1",
  encryptedSecret: "v1.iv.ciphertext.tag",
}

type FakeError = {
  code: string
  message: string
  details?: string
} | null

/** Fakes `insert` and the `select().eq().eq().maybeSingle()` read. */
function createFakeClient(insertError: FakeError, found: unknown = null) {
  const insert = vi.fn().mockResolvedValue({ error: insertError })
  const query = {
    eq: vi.fn(() => query),
    maybeSingle: vi.fn().mockResolvedValue({ data: found, error: null }),
  }
  const from = vi.fn(() => ({ insert, select: vi.fn(() => query) }))
  return {
    client: { from } as unknown as BrokerageSupabaseClient,
    from,
    insert,
  }
}

describe("SupabaseBrokerageRepository", () => {
  it("inserts the credential with snake_case columns", async () => {
    const { client, from, insert } = createFakeClient(null)

    await expect(
      new SupabaseBrokerageRepository(client).insertCredentialIfAbsent(
        credential,
      ),
    ).resolves.toEqual({ credential, created: true })
    expect(from).toHaveBeenCalledWith(CREDENTIALS_TABLE)
    expect(insert).toHaveBeenCalledWith({
      user_id: "user-1",
      provider: "snaptrade",
      provider_user_id: "provider-user-1",
      encrypted_secret: "v1.iv.ciphertext.tag",
    })
  })

  it("returns the stored credential when the insert loses a race", async () => {
    const { client } = createFakeClient(
      { code: "23505", message: "duplicate key" },
      {
        user_id: "user-1",
        provider: "snaptrade",
        provider_user_id: "provider-user-0",
        encrypted_secret: "v1.winner",
      },
    )

    await expect(
      new SupabaseBrokerageRepository(client).insertCredentialIfAbsent(
        credential,
      ),
    ).resolves.toEqual({
      credential: {
        ...credential,
        providerUserId: "provider-user-0",
        encryptedSecret: "v1.winner",
      },
      created: false,
    })
  })

  it("throws when a duplicate isn't the user's own credential", async () => {
    const { client } = createFakeClient({
      code: "23505",
      message: "duplicate key",
    })

    await expect(
      new SupabaseBrokerageRepository(client).insertCredentialIfAbsent(
        credential,
      ),
    ).rejects.toThrow("Failed to store brokerage credential")
  })

  it("keeps the failing row (with the encrypted secret) out of errors", async () => {
    const { client } = createFakeClient({
      code: "23514",
      message: "new row violates check constraint",
      details: "Failing row contains (user-1, snaptrade, v1.iv.ciphertext.tag)",
    })

    const error = await new SupabaseBrokerageRepository(client)
      .insertCredentialIfAbsent(credential)
      .catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(Error)
    expect(JSON.stringify((error as Error).cause)).not.toContain("ciphertext")
    expect((error as Error).message).not.toContain("ciphertext")
  })
})
