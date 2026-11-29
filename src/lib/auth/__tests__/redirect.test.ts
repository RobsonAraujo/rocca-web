import { describe, expect, it } from "vitest"

import { buildSignInPath, getSafeRedirectPath, isPathUnder } from "../redirect"

describe("getSafeRedirectPath", () => {
  it("keeps a path inside the app, with its query and hash", () => {
    expect(getSafeRedirectPath("/dashboard")).toBe("/dashboard")
    expect(getSafeRedirectPath("/dashboard/settings?tab=security#mfa")).toBe(
      "/dashboard/settings?tab=security#mfa",
    )
  })

  it.each([
    ["an absolute URL", "https://evil.com/dashboard"],
    ["a protocol-relative URL", "//evil.com/dashboard"],
    ["a backslash host", "/\\evil.com"],
    ["a javascript: URL", "javascript:alert(1)"],
    ["an encoded newline", "/dashboard\n//evil.com"],
    ["a tab", "/dash\tboard"],
    ["a path outside the app", "/preview"],
    ["an auth page", "/sign-in"],
    ["a lookalike prefix", "/dashboard-evil"],
    ["a dot segment escaping the app", "/dashboard/../preview"],
    ["an empty string", ""],
    ["an overly long value", `/dashboard/${"a".repeat(2100)}`],
  ])("rejects %s", (_label, value) => {
    expect(getSafeRedirectPath(value)).toBe("/dashboard")
  })

  it("rejects values that aren't strings", () => {
    expect(getSafeRedirectPath(null)).toBe("/dashboard")
    expect(getSafeRedirectPath(undefined)).toBe("/dashboard")
    expect(getSafeRedirectPath(["/dashboard"])).toBe("/dashboard")
  })

  it("uses the given fallback", () => {
    expect(getSafeRedirectPath("//evil.com", "")).toBe("")
  })
})

describe("buildSignInPath", () => {
  it("returns the bare sign-in page without a destination", () => {
    expect(buildSignInPath()).toBe("/sign-in")
    expect(buildSignInPath("/dashboard")).toBe("/sign-in")
  })

  it("carries a safe destination, encoded", () => {
    expect(buildSignInPath("/dashboard/settings?tab=a&b=c")).toBe(
      "/sign-in?next=%2Fdashboard%2Fsettings%3Ftab%3Da%26b%3Dc",
    )
  })

  it("drops an unsafe destination", () => {
    expect(buildSignInPath("//evil.com")).toBe("/sign-in")
  })
})

describe("isPathUnder", () => {
  it("matches the prefix itself and its children only", () => {
    expect(isPathUnder("/dashboard", "/dashboard")).toBe(true)
    expect(isPathUnder("/dashboard/x", "/dashboard")).toBe(true)
    expect(isPathUnder("/dashboards", "/dashboard")).toBe(false)
  })
})
