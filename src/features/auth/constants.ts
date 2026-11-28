/** Form field names, shared by the forms and the actions that read them. */
export const AUTH_FIELDS = {
  fullName: "fullName",
  email: "email",
  password: "password",
  confirmPassword: "confirmPassword",
  /** Where to go after signing in. Untrusted: always checked on the server. */
  next: "next",
  /** The hidden input Cloudflare Turnstile adds to the form with its token. */
  captcha: "cf-turnstile-response",
} as const
