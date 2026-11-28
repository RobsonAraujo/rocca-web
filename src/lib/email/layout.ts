import { emailColors as c, emailFont as font } from "./theme"

/**
 * The one HTML shell every Rocca email uses: logo, card, call to action,
 * a note from the founders and a footer. Table layout and inline styles,
 * because that's what email clients render reliably; classic Outlook on
 * Windows ignores max-width, so it gets a fixed-width table of its own.
 *
 * Text is escaped. URLs are escaped for attributes but otherwise kept as
 * given, so provider placeholders (Supabase `{{ .SiteURL }}`, Resend
 * `{{{RESEND_UNSUBSCRIBE_URL}}}`) pass through. Never put user-controlled
 * data (a name from sign-up) into an email: it could inject links.
 */

export type EmailOptions = {
  /** Base URL for links and images: an absolute URL or a provider placeholder. */
  siteUrl: string
  brandName: string
  /** Shown in the inbox preview, after the subject. */
  preheader: string
  title: string
  paragraphs: readonly string[]
  action?: { label: string; url: string; showUrlFallback?: boolean }
  /** Small print under the button (expiry, "ignore this if…"). */
  note?: string
  signature: {
    /** A personal note from the founders; omitted in security emails. */
    message?: string
    names: string
    role: string
    founders: readonly { name: string; photoPath: string }[]
  }
  /** Why the reader got this email. */
  footer: string
  /** Required for marketing emails; transactional ones leave it out. */
  unsubscribe?: { label: string; url: string }
}

export function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

const text = (size: number, color: string, extra = "", lineHeight = 1.6) =>
  `margin:0;font-family:${font};font-size:${size}px;line-height:${lineHeight};color:${color};${extra}`

function paragraph(content: string) {
  return `<p style="${text(16, c.foreground, "margin-bottom:16px;")}">${escapeHtml(content)}</p>`
}

function button({ label, url }: { label: string; url: string }) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 24px;">
<tr><td style="border-radius:12px;background-color:${c.brand};">
<a href="${escapeHtml(url)}" target="_blank" style="display:inline-block;padding:14px 26px;font-family:${font};font-size:15px;font-weight:600;line-height:1;color:${c.brandForeground};text-decoration:none;border-radius:12px;">${escapeHtml(label)}</a>
</td></tr>
</table>`
}

function urlFallback(url: string) {
  return `<p style="${text(13, c.mutedForeground, "margin-bottom:16px;")}">If the button doesn't work, copy this link into your browser:<br><a href="${escapeHtml(url)}" style="color:${c.brand};word-break:break-all;">${escapeHtml(url)}</a></p>`
}

function signature(siteUrl: string, s: EmailOptions["signature"]) {
  const photos = s.founders
    .map(
      (founder) =>
        `<td style="padding-right:8px;"><img src="${escapeHtml(siteUrl + founder.photoPath)}" width="48" height="48" alt="${escapeHtml(founder.name)}" style="display:block;width:48px;height:48px;border-radius:50%;border:2px solid ${c.card};"></td>`,
    )
    .join("")
  const message = s.message
    ? `<p style="${text(15, c.foreground, "margin-bottom:20px;")}">${escapeHtml(s.message)}</p>`
    : ""
  return `<tr><td style="padding:28px 32px 32px;border-top:1px solid ${c.border};">
${message}<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${photos}
<td style="padding-left:4px;vertical-align:middle;"><p style="${text(15, c.foreground, "font-weight:600;", 1.3)}">${escapeHtml(s.names)}</p><p style="${text(13, c.mutedForeground, "", 1.3)}">${escapeHtml(s.role)}</p></td>
</tr></table>
</td></tr>`
}

export function renderEmail(options: EmailOptions) {
  const { siteUrl, brandName, action } = options
  const unsubscribe = options.unsubscribe
    ? `<br><a href="${escapeHtml(options.unsubscribe.url)}" style="color:${c.mutedForeground};">${escapeHtml(options.unsubscribe.label)}</a>`
    : ""

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(options.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${c.canvas};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(options.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${c.canvas};">
<tr><td align="center" style="padding:32px 16px;">
<!--[if mso]><table role="presentation" width="560" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="padding:0 4px 20px;">
<a href="${escapeHtml(siteUrl)}" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:10px;"><img src="${escapeHtml(`${siteUrl}/brand/rocca-mark.png`)}" width="32" height="32" alt="" style="display:block;width:32px;height:32px;border-radius:8px;"></td>
<td style="vertical-align:middle;font-family:${font};font-size:20px;font-weight:600;letter-spacing:-0.01em;color:${c.foreground};">${escapeHtml(brandName)}</td>
</tr></table></a>
</td></tr>
<tr><td style="background-color:${c.card};border:1px solid ${c.border};border-radius:16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="padding:36px 32px 12px;">
<h1 style="${text(24, c.foreground, "margin-bottom:16px;font-weight:600;letter-spacing:-0.01em;", 1.3)}">${escapeHtml(options.title)}</h1>
${options.paragraphs.map(paragraph).join("\n")}
${action ? button(action) : ""}
${action?.showUrlFallback ? urlFallback(action.url) : ""}
${options.note ? `<p style="${text(14, c.mutedForeground, "margin-bottom:16px;")}">${escapeHtml(options.note)}</p>` : ""}
</td></tr>
${signature(siteUrl, options.signature)}
</table>
</td></tr>
<tr><td style="padding:20px 4px 0;">
<p style="${text(12, c.mutedForeground, "", 1.5)}">${escapeHtml(options.footer)}${unsubscribe}</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`
}
