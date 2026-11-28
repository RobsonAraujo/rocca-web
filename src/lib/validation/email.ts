import { z } from "zod"

/** RFC 5321 caps an address at 254 characters. */
export const EMAIL_MAX_LENGTH = 254

/** An email address from a form: trimmed, lowercased and validated. */
export const emailSchema = z
  .string({ error: "Enter your email address." })
  .trim()
  .toLowerCase()
  .min(1, { error: "Enter your email address." })
  .max(EMAIL_MAX_LENGTH, { error: "That email address is too long." })
  .pipe(z.email({ error: "Enter a valid email address." }))
