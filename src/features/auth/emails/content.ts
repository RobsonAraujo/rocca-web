import { siteConfig } from "@/config/site"

/**
 * Copy for the auth emails Supabase sends. Subjects are set next to each
 * template in supabase/config.toml (and in the Supabase dashboard).
 */
export const authEmailContent = {
  confirmation: {
    preheader: "One click to finish creating your account.",
    title: "Confirm your email",
    paragraphs: [
      `Thanks for signing up for ${siteConfig.name}. Confirm this email address to finish creating your account.`,
    ],
    action: "Confirm my email",
    note: "This link expires in one hour and works once. If you didn't create an account, you can safely ignore this email.",
    founderMessage: `Thank you for joining ${siteConfig.name} this early. We're building it to make investing easier to understand, and we're really glad you're here.`,
    footer: `You're receiving this email because this address was used to sign up for ${siteConfig.name}.`,
  },
  recovery: {
    preheader: "Choose a new password for your account.",
    title: "Reset your password",
    paragraphs: [
      `We got a request to reset the password for your ${siteConfig.name} account.`,
    ],
    action: "Choose a new password",
    note: "This link expires in one hour and works once. If you didn't ask for this, ignore this email: your password stays the same.",
    footer: `You're receiving this email because a password reset was requested for this address on ${siteConfig.name}.`,
  },
  passwordChanged: {
    preheader: "If this wasn't you, reset your password now.",
    title: "Your password was changed",
    paragraphs: [
      // {{ .Email }} is filled in by Supabase: the account's own address.
      `The password for your ${siteConfig.name} account ({{ .Email }}) was just changed. If this was you, there's nothing else to do.`,
      "If it wasn't you, reset your password right away to secure your account.",
    ],
    action: "Reset my password",
    footer: `You're receiving this security notice because the password for this ${siteConfig.name} account changed.`,
  },
} as const
