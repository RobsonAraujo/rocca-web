/** Form field names, shared by the forms and the actions that read them. */
export const AUTH_FIELDS = {
  fullName: "fullName",
  email: "email",
  password: "password",
  confirmPassword: "confirmPassword",
  /** Where to go after signing in. Untrusted: always checked on the server. */
  next: "next",
} as const
