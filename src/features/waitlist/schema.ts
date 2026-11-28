import { z } from "zod"

import { EMAIL_MAX_LENGTH, emailSchema } from "@/lib/validation/email"

export { EMAIL_MAX_LENGTH }
export const SOURCE_MAX_LENGTH = 64

export const waitlistSchema = z.object({ email: emailSchema })

export type WaitlistInput = z.infer<typeof waitlistSchema>

const SOURCE_PATTERN = /^[a-z0-9._-]+$/

/**
 * Attribution is best-effort: an odd `utm_source` must never block a signup,
 * so anything unexpected is dropped instead of failing validation.
 */
export function normalizeSource(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined
  const source = value.trim().toLowerCase()
  if (!source || source.length > SOURCE_MAX_LENGTH) return undefined
  return SOURCE_PATTERN.test(source) ? source : undefined
}
