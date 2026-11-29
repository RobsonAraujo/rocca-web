import { describe, expect, it } from "vitest"

import { resetPasswordSchema, signInSchema, signUpSchema } from "../schema"

function firstError(result: {
  success: boolean
  error?: { issues: { message: string; path: PropertyKey[] }[] }
}) {
  return result.error?.issues[0]
}

describe("signUpSchema", () => {
  const valid = {
    fullName: "  Maya Chen ",
    email: " Maya@Example.com ",
    password: "correct-horse",
  }

  it("trims the name and normalizes the email", () => {
    expect(signUpSchema.parse(valid)).toEqual({
      fullName: "Maya Chen",
      email: "maya@example.com",
      password: "correct-horse",
    })
  })

  it("keeps the password exactly as typed", () => {
    expect(
      signUpSchema.parse({ ...valid, password: "  spaced pass  " }).password,
    ).toBe("  spaced pass  ")
  })

  it.each([
    ["a short password", { password: "short" }, "password"],
    [
      "a password past bcrypt's limit",
      { password: "a".repeat(73) },
      "password",
    ],
    ["a blank name", { fullName: "   " }, "fullName"],
    ["a long name", { fullName: "a".repeat(121) }, "fullName"],
    ["an invalid email", { email: "maya@" }, "email"],
  ])("rejects %s", (_label, override, field) => {
    const result = signUpSchema.safeParse({ ...valid, ...override })
    expect(result.success).toBe(false)
    expect(firstError(result)?.path).toEqual([field])
  })

  it("has no composition rules, only length", () => {
    expect(
      signUpSchema.safeParse({ ...valid, password: "aaaaaaaa" }).success,
    ).toBe(true)
  })
})

describe("signInSchema", () => {
  it("accepts any non-empty password (old rules may differ)", () => {
    expect(
      signInSchema.safeParse({ email: "maya@example.com", password: "x" })
        .success,
    ).toBe(true)
  })

  it("rejects an empty password", () => {
    const result = signInSchema.safeParse({
      email: "maya@example.com",
      password: "",
    })
    expect(firstError(result)?.message).toBe("Enter your password.")
  })
})

describe("captcha token", () => {
  it("is optional and dropped when empty", () => {
    const base = { email: "maya@example.com", password: "x" }
    expect(signInSchema.parse(base).captchaToken).toBeUndefined()
    expect(
      signInSchema.parse({ ...base, captchaToken: "" }).captchaToken,
    ).toBeUndefined()
    expect(
      signInSchema.parse({ ...base, captchaToken: "token" }).captchaToken,
    ).toBe("token")
  })

  it("rejects an absurdly long token", () => {
    expect(
      signInSchema.safeParse({
        email: "maya@example.com",
        password: "x",
        captchaToken: "a".repeat(5000),
      }).success,
    ).toBe(false)
  })
})

describe("resetPasswordSchema", () => {
  it("requires both passwords to match", () => {
    const result = resetPasswordSchema.safeParse({
      password: "correct-horse",
      confirmPassword: "correct-hors",
    })
    expect(firstError(result)).toMatchObject({
      path: ["confirmPassword"],
      message: "The passwords don't match.",
    })
  })

  it("accepts a matching pair", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "correct-horse",
        confirmPassword: "correct-horse",
      }).success,
    ).toBe(true)
  })
})
