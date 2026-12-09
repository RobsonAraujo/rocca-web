import { describe, expect, it } from "vitest"

import { firstName } from "../first-name"

describe("firstName", () => {
  it.each([
    ["Maya Chen", "Maya"],
    ["  Maya   Chen ", "Maya"],
    ["Maya", "Maya"],
    ["   ", null],
    [null, null],
  ])("%j → %j", (name, expected) => {
    expect(firstName(name)).toBe(expected)
  })
})
