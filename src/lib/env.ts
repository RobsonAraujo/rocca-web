import "server-only"

import { z } from "zod"

/** Treats empty strings (e.g. `SUPABASE_SECRET_KEY=` in .env) as "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional())

const serverEnvSchema = z
  .object({
    // The project URL isn't a secret; same name as in the Supabase docs.
    NEXT_PUBLIC_SUPABASE_URL: optional(z.url()),
    // The secret key (sb_secret_...). Server only: never prefix with NEXT_PUBLIC_.
    SUPABASE_SECRET_KEY: optional(z.string()),
    // The publishable key (sb_publishable_...). Auth uses it with the user's
    // session cookie, so RLS applies. Not a secret, but only the server reads it.
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: optional(z.string()),
    // Cloudflare Turnstile site key (public). When set, the sign-in, sign-up
    // and reset forms show the CAPTCHA; Supabase Auth checks the token with
    // the secret key, which lives only in the Supabase dashboard.
    TURNSTILE_SITE_KEY: optional(z.string()),
    // News providers, tried in this order: Massive, then Finnhub. With
    // neither, the news card shows simulated headlines.
    MASSIVE_API_KEY: optional(z.string()),
    FINNHUB_API_KEY: optional(z.string()),
    // SnapTrade (brokerage connections), Commercial API key. The client id
    // identifies us; the consumer key signs every request. Server only.
    SNAPTRADE_CLIENT_ID: optional(z.string()),
    SNAPTRADE_CONSUMER_KEY: optional(z.string()),
    // Encrypts each user's SnapTrade userSecret at rest (AES-256-GCM).
    BROKERAGE_CREDENTIALS_KEY: optional(
      z.string().refine(isBase64Key, {
        error:
          "BROKERAGE_CREDENTIALS_KEY must be 32 random bytes, base64-encoded (`openssl rand -base64 32`).",
      }),
    ),
    // The Rocca engine API (proposals, AI answers). Server to server only:
    // the browser never sees either value. Local: http://127.0.0.1:8000.
    ROCCA_ENGINE_URL: optional(
      z.url().refine(isSafeEngineUrl, {
        error:
          "ROCCA_ENGINE_URL must use https, except on localhost or 127.0.0.1 (the API key travels in a header).",
      }),
    ),
    // Sent as X-API-Key; the same value as the engine's ROCCA_ENGINE_API_KEY.
    ROCCA_ENGINE_API_KEY: optional(z.string().min(16)),
  })
  .refine(
    (env) =>
      Boolean(env.NEXT_PUBLIC_SUPABASE_URL) ===
      Boolean(env.SUPABASE_SECRET_KEY),
    {
      error:
        "Set both NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY, or neither (to use the in-memory waitlist).",
    },
  )
  .refine((env) => !env.SUPABASE_SECRET_KEY?.startsWith("sb_publishable_"), {
    // The publishable key can't write to the waitlist (RLS + revoked grants).
    error:
      "SUPABASE_SECRET_KEY holds a publishable key (sb_publishable_...). Use the project's secret key (sb_secret_...).",
  })
  .refine(
    (env) =>
      !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_secret_"),
    {
      // A secret key here would bypass RLS for every signed-in request.
      error:
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY holds a secret key (sb_secret_...). Use the project's publishable key (sb_publishable_...).",
    },
  )
  .refine(
    (env) => {
      const set = brokerageKeys(env).filter(Boolean).length
      return set === 0 || set === 3
    },
    {
      error:
        "Set SNAPTRADE_CLIENT_ID, SNAPTRADE_CONSUMER_KEY and BROKERAGE_CREDENTIALS_KEY together, or none (brokerage connections off).",
    },
  )
  .refine(
    (env) =>
      !brokerageKeys(env).some(Boolean) ||
      Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SECRET_KEY),
    {
      // The credentials table is reachable only with the secret key.
      error:
        "Brokerage connections need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.",
    },
  )
  .refine(
    (env) =>
      Boolean(env.ROCCA_ENGINE_URL) === Boolean(env.ROCCA_ENGINE_API_KEY),
    {
      error:
        "Set ROCCA_ENGINE_URL and ROCCA_ENGINE_API_KEY together, or neither (proposals and AI answers off).",
    },
  )

function isSafeEngineUrl(value: string) {
  const url = new URL(value)
  return (
    url.protocol === "https:" ||
    (url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
  )
}

function brokerageKeys(env: {
  SNAPTRADE_CLIENT_ID?: string
  SNAPTRADE_CONSUMER_KEY?: string
  BROKERAGE_CREDENTIALS_KEY?: string
}) {
  return [
    env.SNAPTRADE_CLIENT_ID,
    env.SNAPTRADE_CONSUMER_KEY,
    env.BROKERAGE_CREDENTIALS_KEY,
  ]
}

function isBase64Key(value: string) {
  return (
    /^[A-Za-z0-9+/]+={0,2}$/.test(value) &&
    Buffer.from(value, "base64").length === 32
  )
}

export type ServerEnv = z.infer<typeof serverEnvSchema>

/**
 * Parses server-only environment variables. Called lazily (not at import time)
 * so a misconfigured env fails the request that needs it, with a clear message.
 */
export function getServerEnv(
  source: Record<string, string | undefined> = process.env,
): ServerEnv {
  const parsed = serverEnvSchema.safeParse(source)
  if (!parsed.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(parsed.error)}`,
    )
  }
  return parsed.data
}
