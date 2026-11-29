import { describe, expect, it } from "vitest"

import { toSessionUser } from "../claims"

const userId = "8f14e45f-ceea-467a-9f3b-2c8e4f7a1b2d"

describe("toSessionUser", () => {
  it("maps verified claims to a narrow user", () => {
    expect(
      toSessionUser({
        sub: userId,
        email: "maya@example.com",
        role: "authenticated",
        amr: [{ method: "password", timestamp: 1_700_000_000 }],
        user_metadata: { full_name: "Maya" },
      }),
    ).toEqual({
      id: userId,
      email: "maya@example.com",
      emailLinkSignInAt: null,
    })
  })

  it.each(["otp", "recovery", "magiclink"])(
    "records when a session came from an emailed link (%s)",
    (method) => {
      expect(
        toSessionUser({
          sub: userId,
          amr: [
            { method: "password", timestamp: 1_700_000_500 },
            { method, timestamp: 1_700_000_000 },
          ],
        }),
      ).toMatchObject({ emailLinkSignInAt: 1_700_000_000 })
    },
  )

  it("ignores sign-ins that don't prove inbox control", () => {
    expect(
      toSessionUser({
        sub: userId,
        amr: [{ method: "oauth", timestamp: 1_700_000_000 }],
      }),
    ).toMatchObject({ emailLinkSignInAt: null })
  })

  it("treats a missing email as null", () => {
    expect(toSessionUser({ sub: userId, email: "" })).toMatchObject({
      email: null,
    })
  })

  it.each([
    ["no claims", null],
    ["a non-uuid subject", { sub: "user-1" }],
    ["a missing subject", { email: "maya@example.com" }],
    ["an anonymous user", { sub: userId, is_anonymous: true }],
    ["a malformed amr", { sub: userId, amr: "password" }],
  ])("returns null for %s", (_label, claims) => {
    expect(toSessionUser(claims)).toBeNull()
  })
})
