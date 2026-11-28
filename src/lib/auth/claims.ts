import { z } from "zod"

/**
 * The verified JWT claims we rely on. Supabase signs them, but we still check
 * the shape: a claim we don't understand is treated as no session.
 */
const claimsSchema = z.object({
  sub: z.uuid(),
  email: z.string().optional(),
  is_anonymous: z.boolean().optional(),
  amr: z
    .array(z.object({ method: z.string(), timestamp: z.number() }))
    .optional(),
})

/**
 * Sign-in methods that come from a link or code we emailed, so they prove the
 * visitor controls the inbox. A password-reset link shows up as `otp`, not
 * `recovery` (checked against the real server in email-links.integration).
 */
const EMAIL_LINK_METHODS: ReadonlySet<string> = new Set([
  "otp",
  "recovery",
  "magiclink",
])

/** The narrow user every caller gets. Never pass raw claims around. */
export type SessionUser = {
  id: string
  email: string | null
  /**
   * When this session was opened from an emailed link (password reset,
   * sign-up confirmation), in epoch seconds. Null for any other sign-in.
   */
  emailLinkSignInAt: number | null
}

export function toSessionUser(claims: unknown): SessionUser | null {
  const parsed = claimsSchema.safeParse(claims)
  if (!parsed.success) return null
  // Anonymous sign-ins are off; if one appears, it isn't a Rocca account.
  if (parsed.data.is_anonymous) return null

  const emailLinkTimes = (parsed.data.amr ?? [])
    .filter(({ method }) => EMAIL_LINK_METHODS.has(method))
    .map(({ timestamp }) => timestamp)

  return {
    id: parsed.data.sub,
    email: parsed.data.email || null,
    emailLinkSignInAt:
      emailLinkTimes.length > 0 ? Math.max(...emailLinkTimes) : null,
  }
}
