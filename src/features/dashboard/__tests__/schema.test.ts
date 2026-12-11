import { describe, expect, it } from "vitest"

import { askRequestSchema } from "../schema"

const question = { messages: [{ role: "user", content: "What do I own?" }] }

describe("askRequestSchema", () => {
  it("answers in plain English unless asked otherwise", () => {
    expect(askRequestSchema.parse(question).style).toBe("simple")
    expect(
      askRequestSchema.parse({ ...question, style: "standard" }).style,
    ).toBe("standard")
  })

  it("refuses a style it doesn't know", () => {
    expect(
      askRequestSchema.safeParse({ ...question, style: "expert" }).success,
    ).toBe(false)
  })
})
