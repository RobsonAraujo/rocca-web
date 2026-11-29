import { describe, expect, it } from "vitest"

import { getSupabaseAuthConfig } from "../config"

describe("getSupabaseAuthConfig", () => {
  it("returns the URL and publishable key when both are set", () => {
    expect(
      getSupabaseAuthConfig({
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54421",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
      }),
    ).toEqual({
      url: "http://127.0.0.1:54421",
      publishableKey: "sb_publishable_x",
    })
  })

  it("returns null when either is missing", () => {
    expect(getSupabaseAuthConfig({})).toBeNull()
    expect(
      getSupabaseAuthConfig({ NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1" }),
    ).toBeNull()
    expect(
      getSupabaseAuthConfig({
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
      }),
    ).toBeNull()
  })
})
