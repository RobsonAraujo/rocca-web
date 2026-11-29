import { describe, expect, it } from "vitest"

import { authEmailTemplates } from "../templates"

const templates = Object.entries(authEmailTemplates)

describe("auth email templates", () => {
  // The committed files are what Supabase sends. Regenerate with -u.
  it.each(templates)(
    "supabase/templates/%s.html matches the source",
    async (name, html) => {
      await expect(html).toMatchFileSnapshot(
        `../../../../../supabase/templates/${name}.html`,
      )
    },
  )

  it("links sign-up and reset to our confirm route with the token hash", () => {
    expect(authEmailTemplates.confirmation).toContain(
      'href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=email"',
    )
    expect(authEmailTemplates.recovery).toContain(
      'href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=recovery"',
    )
  })

  it("never puts user-supplied data (like the sign-up name) in an email", () => {
    for (const [, html] of templates) {
      expect(html).not.toMatch(/\.Data\b/)
      expect(html).not.toContain("{{ .ConfirmationURL }}")
    }
  })

  it("signs every email from the founders, with their photos", () => {
    for (const [, html] of templates) {
      expect(html).toContain("Robson &amp; Caio")
      expect(html).toContain('src="{{ .SiteURL }}/founders/robson-email.jpg"')
      expect(html).toContain('src="{{ .SiteURL }}/founders/caio-email.jpg"')
    }
  })

  it("keeps the personal thank-you out of security emails", () => {
    expect(authEmailTemplates.confirmation).toContain("Thank you for joining")
    expect(authEmailTemplates.recovery).not.toContain("Thank you for joining")
    expect(authEmailTemplates["password-changed"]).not.toContain(
      "Thank you for joining",
    )
  })
})
