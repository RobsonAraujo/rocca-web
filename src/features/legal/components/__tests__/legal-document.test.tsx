import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { privacyPolicy, termsOfUse } from "@/features/legal/content"
import { LegalDocument } from "../legal-document"

describe("LegalDocument", () => {
  it.each([privacyPolicy, termsOfUse])(
    "renders $title with its sections and a link to the other document",
    (document) => {
      render(<LegalDocument document={document} />)

      expect(
        screen.getByRole("heading", { level: 1, name: document.title }),
      ).toBeInTheDocument()
      for (const section of document.sections) {
        expect(
          screen.getByRole("heading", { level: 2, name: section.heading }),
        ).toBeInTheDocument()
      }
      // No contact email until there's an inbox someone reads.
      expect(screen.queryByText(/@roccainvest\.com/)).not.toBeInTheDocument()
      expect(
        screen.getByRole("link", { name: document.related.label }),
      ).toHaveAttribute("href", document.related.href)
      expect(screen.getByText(/Last updated/)).toBeInTheDocument()
    },
  )
})

describe("privacy policy", () => {
  const text = JSON.stringify(privacyPolicy)

  // It must match what the product does: we do store account data.
  it("says what we store, never that we store nothing", () => {
    expect(text).toContain("your name, your email address")
    expect(text).not.toMatch(/don't store any|store no data|collect nothing/i)
  })

  it("names every provider that processes personal data", () => {
    for (const provider of [
      "Supabase",
      "Vercel",
      "Cloudflare Turnstile",
      "Resend",
      "Google",
    ]) {
      expect(text).toContain(provider)
    }
  })
})

describe("terms of use", () => {
  it("makes no promise of returns", () => {
    expect(JSON.stringify(termsOfUse)).not.toMatch(
      /guarantee(d)? (returns|results|profit)|beat the market/i,
    )
  })
})
