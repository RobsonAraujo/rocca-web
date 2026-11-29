import { describe, expect, it } from "vitest"

import {
  failedState,
  getFieldError,
  getFormError,
  invalidInputState,
  isAuthErrorKey,
  readText,
} from "../form-state"
import { signUpSchema } from "../schema"

describe("invalidInputState", () => {
  it("points at the first invalid field", () => {
    const result = signUpSchema.safeParse({
      fullName: "Maya",
      email: "maya@",
      password: "correct-horse",
    })
    if (result.success) throw new Error("expected invalid input")

    const state = invalidInputState(result.error, { email: "maya@" })
    expect(state).toEqual({
      status: "error",
      message: "Enter a valid email address.",
      field: "email",
      values: { email: "maya@" },
    })
    expect(getFieldError(state, "email")).toBe("Enter a valid email address.")
    expect(getFieldError(state, "password")).toBeUndefined()
    expect(getFormError(state)).toBeUndefined()
  })
})

describe("failedState", () => {
  it("shows credential errors above the form", () => {
    const state = failedState("invalid_credentials", {})
    expect(getFormError(state)).toBe("Email or password is incorrect.")
  })

  it("shows password problems on the password field", () => {
    const state = failedState("weak_password", {})
    expect(getFieldError(state, "password")).toBe("Choose a stronger password.")
    expect(getFormError(state)).toBeUndefined()
  })
})

describe("isAuthErrorKey", () => {
  it("accepts known keys only", () => {
    expect(isAuthErrorKey("link_expired")).toBe(true)
    expect(isAuthErrorKey("<script>")).toBe(false)
    expect(isAuthErrorKey("toString")).toBe(false)
    expect(isAuthErrorKey("__proto__")).toBe(false)
    expect(isAuthErrorKey(null)).toBe(false)
  })
})

describe("readText", () => {
  it("reads strings and ignores files or missing fields", () => {
    const data = new FormData()
    data.set("email", "maya@example.com")
    data.set("upload", new Blob(["x"]))
    expect(readText(data, "email")).toBe("maya@example.com")
    expect(readText(data, "upload")).toBe("")
    expect(readText(data, "missing")).toBe("")
  })
})
