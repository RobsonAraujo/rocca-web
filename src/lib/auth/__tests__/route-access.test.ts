import { describe, expect, it } from "vitest"

import { decideRouteAccess, getRouteAccess } from "../route-access"

describe("getRouteAccess", () => {
  it.each([
    ["/dashboard", "protected"],
    ["/dashboard/settings", "protected"],
    ["/sign-in", "guest-only"],
    ["/sign-up", "guest-only"],
    ["/forgot-password", "guest-only"],
    ["/reset-password", "session-aware"],
    ["/", "public"],
    ["/demo", "public"],
    ["/preview", "public"],
    ["/auth/callback", "public"],
    ["/dashboards", "public"],
  ])("classifies %s as %s", (pathname, access) => {
    expect(getRouteAccess(pathname)).toBe(access)
  })
})

describe("decideRouteAccess", () => {
  it("sends a signed-out visitor from the app to sign-in, keeping the path", () => {
    expect(
      decideRouteAccess({
        pathname: "/dashboard/settings",
        search: "?tab=profile",
        isSignedIn: false,
      }),
    ).toEqual({
      type: "redirect",
      to: "/sign-in?next=%2Fdashboard%2Fsettings%3Ftab%3Dprofile",
    })
  })

  it("lets a signed-in user into the app", () => {
    expect(
      decideRouteAccess({
        pathname: "/dashboard",
        search: "",
        isSignedIn: true,
      }),
    ).toEqual({ type: "continue" })
  })

  it("sends a signed-in user away from sign-in and sign-up", () => {
    for (const pathname of ["/sign-in", "/sign-up", "/forgot-password"]) {
      expect(
        decideRouteAccess({ pathname, search: "", isSignedIn: true }),
      ).toEqual({ type: "redirect", to: "/dashboard" })
    }
  })

  it("never bounces reset password, which runs on a recovery session", () => {
    for (const isSignedIn of [true, false]) {
      expect(
        decideRouteAccess({
          pathname: "/reset-password",
          search: "",
          isSignedIn,
        }),
      ).toEqual({ type: "continue" })
    }
  })

  it("leaves public pages alone", () => {
    expect(
      decideRouteAccess({
        pathname: "/preview",
        search: "",
        isSignedIn: false,
      }),
    ).toEqual({ type: "continue" })
  })
})
