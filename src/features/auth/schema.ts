import { z } from "zod"

import { emailSchema } from "@/lib/validation/email"

export const PASSWORD_MIN_LENGTH = 8
/** bcrypt (used by Supabase Auth) ignores anything past 72 bytes. */
export const PASSWORD_MAX_LENGTH = 72
export const FULL_NAME_MAX_LENGTH = 120

// Length only, no composition rules (NIST SP 800-63B).
const newPasswordSchema = z
  .string({ error: "Enter a password." })
  .min(PASSWORD_MIN_LENGTH, {
    error: `Use at least ${PASSWORD_MIN_LENGTH} characters.`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    error: `Use at most ${PASSWORD_MAX_LENGTH} characters.`,
  })

/**
 * The Turnstile token, when the CAPTCHA is on. Supabase Auth verifies it; we
 * only bound its size and drop it when empty.
 */
const captchaTokenSchema = z
  .string()
  .trim()
  .max(4096)
  .transform((token) => token || undefined)
  .optional()

export const signInSchema = z.object({
  email: emailSchema,
  captchaToken: captchaTokenSchema,
  password: z
    .string({ error: "Enter your password." })
    .min(1, { error: "Enter your password." })
    .max(PASSWORD_MAX_LENGTH, { error: "Email or password is incorrect." }),
})

export const signUpSchema = z.object({
  captchaToken: captchaTokenSchema,
  fullName: z
    .string({ error: "Enter your name." })
    .trim()
    .min(1, { error: "Enter your name." })
    .max(FULL_NAME_MAX_LENGTH, { error: "That name is too long." }),
  email: emailSchema,
  password: newPasswordSchema,
})

export const forgotPasswordSchema = z.object({
  email: emailSchema,
  captchaToken: captchaTokenSchema,
})

export const resetPasswordSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string({ error: "Repeat the new password." }),
  })
  .refine((input) => input.password === input.confirmPassword, {
    error: "The passwords don't match.",
    path: ["confirmPassword"],
  })

export type SignInInput = z.infer<typeof signInSchema>
export type SignUpInput = z.infer<typeof signUpSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
