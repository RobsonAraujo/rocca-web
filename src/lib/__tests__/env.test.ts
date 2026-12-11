import { describe, expect, it } from "vitest"

import { getServerEnv } from "../env"

describe("getServerEnv", () => {
  it("allows running without Supabase (in-memory waitlist)", () => {
    expect(getServerEnv({})).toEqual({})
  })

  it("treats empty strings as unset", () => {
    expect(
      getServerEnv({ NEXT_PUBLIC_SUPABASE_URL: "", SUPABASE_SECRET_KEY: "" }),
    ).toEqual({})
  })

  it("parses a complete Supabase configuration", () => {
    expect(
      getServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
        SUPABASE_SECRET_KEY: "sb_secret_abc",
      }),
    ).toEqual({
      NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
      SUPABASE_SECRET_KEY: "sb_secret_abc",
    })
  })

  it("reads the optional news keys, treating empty ones as unset", () => {
    expect(getServerEnv({ MASSIVE_API_KEY: "", FINNHUB_API_KEY: "" })).toEqual(
      {},
    )
    expect(
      getServerEnv({ MASSIVE_API_KEY: "m1", FINNHUB_API_KEY: "abc123" }),
    ).toEqual({ MASSIVE_API_KEY: "m1", FINNHUB_API_KEY: "abc123" })
  })

  it("reads the publishable key used by auth", () => {
    expect(
      getServerEnv({
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
      }),
    ).toEqual({ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x" })
  })

  it("reads the CAPTCHA site key, treating an empty one as unset", () => {
    expect(getServerEnv({ TURNSTILE_SITE_KEY: "" })).toEqual({})
    expect(getServerEnv({ TURNSTILE_SITE_KEY: "0x4AAA" })).toEqual({
      TURNSTILE_SITE_KEY: "0x4AAA",
    })
  })

  it("fails when a secret key is used as the publishable key", () => {
    expect(() =>
      getServerEnv({ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_abc" }),
    ).toThrow(/holds a secret key/)
  })

  it("fails when only the URL is set (e.g. secret key missing in Vercel)", () => {
    expect(() =>
      getServerEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co" }),
    ).toThrow(/Set both NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY/)
  })

  it("fails when the publishable key is used as the secret key", () => {
    expect(() =>
      getServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
        SUPABASE_SECRET_KEY: "sb_publishable_abc",
      }),
    ).toThrow(/holds a publishable key/)
  })

  describe("brokerage connections", () => {
    const supabase = {
      NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
      SUPABASE_SECRET_KEY: "sb_secret_abc",
    }
    const brokerage = {
      SNAPTRADE_CLIENT_ID: "ROCCA-TEST",
      SNAPTRADE_CONSUMER_KEY: "consumer-key",
      BROKERAGE_CREDENTIALS_KEY: Buffer.alloc(32, 7).toString("base64"),
    }

    it("reads the SnapTrade keys and the encryption key together", () => {
      expect(getServerEnv({ ...supabase, ...brokerage })).toEqual({
        ...supabase,
        ...brokerage,
      })
    })

    it("fails when only some of them are set", () => {
      expect(() =>
        getServerEnv({
          ...supabase,
          SNAPTRADE_CLIENT_ID: brokerage.SNAPTRADE_CLIENT_ID,
          SNAPTRADE_CONSUMER_KEY: brokerage.SNAPTRADE_CONSUMER_KEY,
        }),
      ).toThrow(/together, or none/)
    })

    it("fails without the Supabase secret key to store credentials", () => {
      expect(() => getServerEnv(brokerage)).toThrow(
        /need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY/,
      )
    })

    it("fails when the encryption key isn't 32 bytes of base64", () => {
      for (const key of [
        Buffer.alloc(16).toString("base64"),
        "not base64!",
        "a-passphrase-someone-typed-by-hand",
      ]) {
        expect(() =>
          getServerEnv({
            ...supabase,
            ...brokerage,
            BROKERAGE_CREDENTIALS_KEY: key,
          }),
        ).toThrow(/must be 32 random bytes/)
      }
    })
  })

  it("fails on an invalid Supabase URL", () => {
    expect(() =>
      getServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
        SUPABASE_SECRET_KEY: "key",
      }),
    ).toThrow(/Invalid environment variables/)
  })

  describe("the portfolio engine", () => {
    const key = "engine-key-0123456789"

    it("reads the engine URL and key together", () => {
      expect(
        getServerEnv({
          ROCCA_ENGINE_URL: "http://127.0.0.1:8000",
          ROCCA_ENGINE_API_KEY: key,
        }),
      ).toEqual({
        ROCCA_ENGINE_URL: "http://127.0.0.1:8000",
        ROCCA_ENGINE_API_KEY: key,
      })
      expect(
        getServerEnv({
          ROCCA_ENGINE_URL: "https://rocca-engine.vercel.app",
          ROCCA_ENGINE_API_KEY: key,
        }),
      ).toMatchObject({ ROCCA_ENGINE_URL: "https://rocca-engine.vercel.app" })
    })

    it("requires https outside localhost, since the key travels in a header", () => {
      expect(() =>
        getServerEnv({
          ROCCA_ENGINE_URL: "http://rocca-engine.example.com",
          ROCCA_ENGINE_API_KEY: key,
        }),
      ).toThrow(/must use https/)
    })

    it("fails when only one of the two is set", () => {
      expect(() =>
        getServerEnv({ ROCCA_ENGINE_URL: "http://localhost:8000" }),
      ).toThrow(/ROCCA_ENGINE_URL and ROCCA_ENGINE_API_KEY together/)
      expect(() => getServerEnv({ ROCCA_ENGINE_API_KEY: key })).toThrow(
        /ROCCA_ENGINE_URL and ROCCA_ENGINE_API_KEY together/,
      )
    })
  })
})
