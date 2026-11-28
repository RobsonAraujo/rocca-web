import { siteConfig } from "@/config/site"

import type { AuthErrorKey } from "./types"

export const GENERIC_AUTH_ERROR =
  "Something went wrong on our side. Please try again."

export const authErrorMessages: Record<AuthErrorKey, string> = {
  invalid_credentials: "Email or password is incorrect.",
  email_not_confirmed:
    "Confirm your email first. Check your inbox for the link, or sign up again to get a new one.",
  weak_password: "Choose a stronger password.",
  same_password: "Choose a password different from your current one.",
  rate_limited: "Too many attempts. Wait a few minutes and try again.",
  captcha_failed:
    "We couldn't verify you're human. Complete the security check and try again.",
  signup_disabled:
    "Sign-ups aren't open yet. Join the waitlist and we'll email you an invite.",
  link_expired: "That link expired or was already used. Request a new one.",
  recovery_required:
    "For your security, request a new reset link to choose a new password.",
  reauthentication_needed:
    "For your security, sign in again before changing your password.",
  oauth_failed: "We couldn't sign you in with Google. Please try again.",
}

export const authContent = {
  fields: {
    fullName: "Full name",
    email: "Email",
    password: "Password",
    newPassword: "New password",
    confirmPassword: "Repeat new password",
    passwordHint: "At least 8 characters.",
  },
  divider: "or",
  google: { label: "Continue with Google", pending: "Opening Google…" },
  signIn: {
    title: `Sign in to ${siteConfig.name}`,
    description: "Welcome back.",
    submit: "Sign in",
    pending: "Signing in…",
    forgotPassword: "Forgot password?",
    footer: `New to ${siteConfig.name}?`,
    footerLink: "Create an account",
  },
  signUp: {
    title: "Create your account",
    description: `Start using ${siteConfig.name} in a minute.`,
    submit: "Create account",
    pending: "Creating account…",
    checkEmail:
      "Check your inbox: we sent you a link to confirm your email. It expires in one hour.",
    footer: "Already have an account?",
    footerLink: "Sign in",
    consent: {
      before: "By creating an account, you agree to our",
      terms: "Terms of Use",
      and: "and",
      privacy: "Privacy Policy",
    },
  },
  forgotPassword: {
    title: "Reset your password",
    description: "We'll email you a link to choose a new one.",
    submit: "Send reset link",
    pending: "Sending…",
    sent: "If an account exists for that email, a reset link is on its way. It expires in one hour.",
    footer: "Remembered it?",
    footerLink: "Back to sign in",
  },
  resetPassword: {
    title: "Choose a new password",
    description: "You'll stay signed in on this device.",
    submit: "Update password",
    pending: "Updating…",
    footer: "Link not working?",
    footerLink: "Request a new one",
  },
  signOut: { label: "Sign out", pending: "Signing out…" },
} as const
