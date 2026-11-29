import { describe, expect, it } from "vitest"

import { renderWelcomeEmail } from "../welcome"

/**
 * emails/welcome.html (one folder up) is the paste-ready version for a Resend
 * broadcast, so its links and images use the production domain (the
 * NEXT_PUBLIC_SITE_URL in Vercel). After changing either, regenerate with
 * `pnpm exec vitest run src/features/waitlist/emails -u`.
 */
const PRODUCTION_SITE_URL = "https://www.roccainvest.com"

const html = renderWelcomeEmail({
  siteUrl: PRODUCTION_SITE_URL,
  unsubscribeUrl: "{{{RESEND_UNSUBSCRIBE_URL}}}",
})

describe("welcome email", () => {
  it("welcome.html matches the source", async () => {
    await expect(html).toMatchFileSnapshot("../welcome.html")
  })

  it("carries Resend's unsubscribe link", () => {
    expect(html).toContain('href="{{{RESEND_UNSUBSCRIBE_URL}}}"')
  })

  it("thanks the reader from the founders, with their photos", () => {
    expect(html).toContain("Thank you for believing in it this early.")
    expect(html).toContain(
      `src="${PRODUCTION_SITE_URL}/founders/caio-email.jpg"`,
    )
  })

  it("promises no returns or results", () => {
    expect(html).not.toMatch(/return|profit|guarantee|beat the market/i)
  })
})
