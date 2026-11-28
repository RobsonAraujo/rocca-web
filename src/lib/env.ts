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
