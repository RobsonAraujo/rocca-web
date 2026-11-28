/** Errors the UI explains. Keys double as the `?error=` values on redirects. */
export type AuthErrorKey =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "weak_password"
  | "same_password"
  | "rate_limited"
  | "captcha_failed"
  | "signup_disabled"
  | "link_expired"
  | "recovery_required"
  | "reauthentication_needed"
  | "oauth_failed"

export type AuthField = "fullName" | "email" | "password" | "confirmPassword"

/** What a form gets back to refill. Never includes a password. */
export type AuthFormValues = { fullName?: string; email?: string }

export type AuthFormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | {
      status: "error"
      message: string
      field?: AuthField
      values: AuthFormValues
    }

export const initialAuthFormState: AuthFormState = { status: "idle" }
