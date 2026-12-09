import { describe, expect, it } from "vitest"

import { slugify, splitLead } from "../text"

describe("splitLead", () => {
  it("splits after the first sentence", () => {
    expect(
      splitLead("Rocca reads your accounts. It explains what it sees."),
    ).toEqual({
      lead: "Rocca reads your accounts.",
      rest: "It explains what it sees.",
    })
  })

  it("keeps everything after the first sentence together", () => {
    expect(splitLead("One. Two! Three?")).toEqual({
      lead: "One.",
      rest: "Two! Three?",
    })
  })

  it("returns a single sentence as the lead", () => {
    expect(splitLead("  I can read your accounts.  ")).toEqual({
      lead: "I can read your accounts.",
      rest: "",
    })
  })

  it("doesn't split inside abbreviations or numbers", () => {
    expect(splitLead("Built for U.S. investors. Free to start.")).toEqual({
      lead: "Built for U.S. investors.",
      rest: "Free to start.",
    })
    expect(splitLead("Up 2.5 percent today.").rest).toBe("")
  })

  it("splits before a quoted sentence", () => {
    expect(splitLead('Ask anything. "Am I diversified?"').rest).toBe(
      '"Am I diversified?"',
    )
  })
})

describe("slugify", () => {
  it.each([
    ["How we use it", "how-we-use-it"],
    ["Cookies & tracking", "cookies-and-tracking"],
    ["  Who we are?  ", "who-we-are"],
    ["Données personnelles", "donnees-personnelles"],
    ["1. Scope", "1-scope"],
  ])("%s → %s", (input, slug) => {
    expect(slugify(input)).toBe(slug)
  })
})
