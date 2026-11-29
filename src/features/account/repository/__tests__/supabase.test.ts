import { describe, expect, it, vi } from "vitest"

import {
  type ProfileSupabaseClient,
  SupabaseProfileRepository,
} from "../supabase"

const userId = "8f14e45f-ceea-467a-9f3b-2c8e4f7a1b2d"

function fakeClient(result: { data: unknown; error: unknown }) {
  const maybeSingle = vi.fn().mockResolvedValue(result)
  const eq = vi.fn().mockReturnValue({ maybeSingle })
  const select = vi.fn().mockReturnValue({ eq })
  const from = vi.fn().mockReturnValue({ select })
  return {
    client: { from } as unknown as ProfileSupabaseClient,
    from,
    select,
    eq,
  }
}

describe("SupabaseProfileRepository", () => {
  it("reads only the requested user's row and maps it", async () => {
    const { client, from, select, eq } = fakeClient({
      data: { id: userId, full_name: "Maya Chen" },
      error: null,
    })

    await expect(
      new SupabaseProfileRepository(client).findById(userId),
    ).resolves.toEqual({ id: userId, fullName: "Maya Chen" })
    expect(from).toHaveBeenCalledWith("profiles")
    expect(select).toHaveBeenCalledWith("id, full_name")
    expect(eq).toHaveBeenCalledWith("id", userId)
  })

  it("returns null when there's no visible row", async () => {
    const { client } = fakeClient({ data: null, error: null })

    await expect(
      new SupabaseProfileRepository(client).findById(userId),
    ).resolves.toBeNull()
  })

  it("throws with the database error as the cause", async () => {
    const dbError = { code: "42501", message: "permission denied" }
    const { client } = fakeClient({ data: null, error: dbError })

    await expect(
      new SupabaseProfileRepository(client).findById(userId),
    ).rejects.toMatchObject({ cause: dbError })
  })

  it("rejects a row with an unexpected shape", async () => {
    const { client } = fakeClient({
      data: { id: userId, full_name: 42 },
      error: null,
    })

    await expect(
      new SupabaseProfileRepository(client).findById(userId),
    ).rejects.toThrow()
  })
})
