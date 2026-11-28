import { siteConfig } from "@/config/site"
import { renderEmail } from "@/lib/email/layout"
import { founderSignature } from "@/lib/email/signature"

import { welcomeEmailContent as copy } from "./content"

/**
 * The welcome email for waitlist signups, sent through Resend. Marketing
 * email, so it carries an unsubscribe link (Resend broadcasts fill in
 * `{{{RESEND_UNSUBSCRIBE_URL}}}`).
 */
export function renderWelcomeEmail({
  siteUrl,
  unsubscribeUrl,
}: {
  siteUrl: string
  unsubscribeUrl: string
}) {
  return renderEmail({
    siteUrl,
    brandName: siteConfig.name,
    preheader: copy.preheader,
    title: copy.title,
    paragraphs: copy.paragraphs,
    action: { label: copy.action, url: siteUrl },
    signature: founderSignature(copy.founderMessage),
    footer: copy.footer,
    unsubscribe: { label: copy.unsubscribe, url: unsubscribeUrl },
  })
}
