import { describe, expect, it } from "vitest"

import { toCurrentAccount } from "../current-account"

const id = "8f14e45f-ceea-467a-9f3b-2c8e4f7a1b2d"

describe("toCurrentAccount", () => {
  it("uses the profile name", () => {
    expect(
      toCurrentAccount(
        { email: "maya@example.com" },
        { id, fullName: "Maya Chen" },
      ),
    ).toEqual({ fullName: "Maya Chen", label: "Maya Chen" })
  })

  it("falls back to the email when there's no name", () => {
    expect(
      toCurrentAccount({ email: "maya@example.com" }, { id, fullName: null }),
    ).toEqual({ fullName: null, label: "maya@example.com" })
    expect(toCurrentAccount({ email: "maya@example.com" }, null)).toEqual({
      fullName: null,
      label: "maya@example.com",
    })
  })

  it("has a label even without a name or an email", () => {
    expect(toCurrentAccount({ email: null }, null)).toEqual({
      fullName: null,
      label: "Your account",
    })
  })
})
