import { describe, expect, it } from "vitest"

import { escapeHtml, renderEmail } from "../layout"

const base = {
  siteUrl: "https://example.com",
  brandName: "Rocca",
  preheader: "Preview",
  title: "Title",
  paragraphs: ["Hello"],
  signature: {
    names: "Robson & Caio",
    role: "Founders",
    founders: [{ name: "Robson", photoPath: "/founders/robson-email.jpg" }],
  },
  footer: "Footer",
}

describe("renderEmail", () => {
  it("escapes text so content can't inject markup", () => {
    const html = renderEmail({
      ...base,
      paragraphs: ['<a href="https://evil.example">click</a>'],
    })
    expect(html).not.toContain('<a href="https://evil.example">')
    expect(html).toContain("&lt;a href=&quot;https://evil.example&quot;&gt;")
  })

  it("builds absolute image URLs from the site URL", () => {
    const html = renderEmail(base)
    expect(html).toContain('src="https://example.com/brand/rocca-mark.png"')
    expect(html).toContain(
      'src="https://example.com/founders/robson-email.jpg"',
    )
  })

  it("adds the unsubscribe link only when given", () => {
    expect(renderEmail(base)).not.toContain("Unsubscribe")
    expect(
      renderEmail({
        ...base,
        unsubscribe: {
          label: "Unsubscribe",
          url: "{{{RESEND_UNSUBSCRIBE_URL}}}",
        },
      }),
    ).toContain('href="{{{RESEND_UNSUBSCRIBE_URL}}}"')
  })

  it("shows the founders' message only when given", () => {
    expect(renderEmail(base)).not.toContain("A note")
    expect(
      renderEmail({
        ...base,
        signature: { ...base.signature, message: "A note" },
      }),
    ).toContain("A note")
  })
})

describe("escapeHtml", () => {
  it("escapes the characters that matter in text and attributes", () => {
    expect(escapeHtml(`<"&'>`)).toBe("&lt;&quot;&amp;'&gt;")
  })
})
