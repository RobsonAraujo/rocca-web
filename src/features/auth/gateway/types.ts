/**
 * Expected outcomes the UI can explain. Anything else is unexpected: the
 * gateway throws, and the boundary logs it and shows a generic error.
 */
export type AuthFailure =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "weak_password"
  | "same_password"
  /** Too many requests from this client (per IP). */
  | "rate_limited"
  /**
   * The provider won't send another email yet: this address got one moments
   * ago, or the project hit its hourly email cap.
   */
  | "email_rate_limited"
  /** The CAPTCHA token was missing, expired or invalid. */
  | "captcha_failed"
  | "signup_disabled"
  /** Sign-up with an email that already has an account. Never shown as such. */
  | "account_exists"
  /** An email link or OAuth code that expired, was used, or doesn't match. */
  | "invalid_link"
  | "no_session"
  /** Changing the password needs a recent sign-in (secure password change). */
  | "reauthentication_needed"

export type AuthResult = { ok: true } | { ok: false; reason: AuthFailure }

export type SignUpResult =
  /** `signedIn` is false while the email still needs confirming. */
  { ok: true; signedIn: boolean } | { ok: false; reason: AuthFailure }

export type OAuthStartResult =
  { ok: true; url: string } | { ok: false; reason: AuthFailure }

export type OAuthProvider = "google"

/** `email` confirms a sign-up; `recovery` opens a password reset. */
export type EmailLinkType = "email" | "recovery"

/**
 * Everything the auth feature asks of the identity provider. The only
 * implementation is Supabase (./supabase.ts); the service and its tests
 * depend on this interface, never on the SDK.
 */
export interface AuthGateway {
  signInWithPassword(credentials: {
    email: string
    password: string
    captchaToken?: string
  }): Promise<AuthResult>
  signUp(input: {
    email: string
    password: string
    fullName: string
    emailRedirectTo: string
    captchaToken?: string
  }): Promise<SignUpResult>
  startOAuthSignIn(input: {
    provider: OAuthProvider
    redirectTo: string
  }): Promise<OAuthStartResult>
  exchangeOAuthCode(code: string): Promise<AuthResult>
  verifyEmailLink(input: {
    tokenHash: string
    type: EmailLinkType
  }): Promise<AuthResult>
  requestPasswordReset(input: {
    email: string
    redirectTo: string
    captchaToken?: string
  }): Promise<AuthResult>
  updatePassword(password: string): Promise<AuthResult>
  signOut(): Promise<AuthResult>
}
