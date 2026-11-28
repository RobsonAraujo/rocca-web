import { routes } from "@/config/routes"
import { siteConfig } from "@/config/site"
import { renderEmail } from "@/lib/email/layout"
import { founderSignature } from "@/lib/email/signature"

import { authEmailContent as copy } from "./content"

/*
 * The HTML of the emails Supabase Auth sends. Supabase fills in the Go
 * template placeholders when it sends. The output is committed to
 * supabase/templates (see templates.test.ts): run
 * `pnpm exec vitest run src/features/auth/emails -u` after a change, then paste
 * the files into the Supabase dashboard for production.
 */

const SITE_URL = "{{ .SiteURL }}"
const TOKEN_HASH = "{{ .TokenHash }}"

/** Our /auth/confirm route verifies the token on the server (works on any device). */
function confirmLink(type: "email" | "recovery") {
  return `${SITE_URL}${routes.authConfirm}?token_hash=${TOKEN_HASH}&type=${type}`
}

const shared = { siteUrl: SITE_URL, brandName: siteConfig.name }

export const authEmailTemplates = {
  confirmation: renderEmail({
    ...shared,
    ...copy.confirmation,
    action: {
      label: copy.confirmation.action,
      url: confirmLink("email"),
      showUrlFallback: true,
    },
    signature: founderSignature(copy.confirmation.founderMessage),
  }),
  recovery: renderEmail({
    ...shared,
    ...copy.recovery,
    action: {
      label: copy.recovery.action,
      url: confirmLink("recovery"),
      showUrlFallback: true,
    },
    signature: founderSignature(),
  }),
  "password-changed": renderEmail({
    ...shared,
    ...copy.passwordChanged,
    action: {
      label: copy.passwordChanged.action,
      url: `${SITE_URL}${routes.forgotPassword}`,
    },
    signature: founderSignature(),
  }),
} as const
