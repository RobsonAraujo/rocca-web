import { describe, expect, it } from "vitest"

import { assertProductionSiteUrl } from "../site-url"

const production = { VERCEL_ENV: "production" }

describe("assertProductionSiteUrl", () => {
  it("accepts an https origin in production", () => {
    expect(() =>
      assertProductionSiteUrl({
        ...production,
        NEXT_PUBLIC_SITE_URL: "https://www.roccainvest.com",
      }),
    ).not.toThrow()
  })

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["not a URL", "roccainvest"],
    ["http", "http://www.roccainvest.com"],
    ["with a trailing slash", "https://www.roccainvest.com/"],
    ["with a path", "https://www.roccainvest.com/app"],
    ["localhost", "http://localhost:3000"],
  ])("fails a production build when it's %s", (_label, value) => {
    expect(() =>
      assertProductionSiteUrl({ ...production, NEXT_PUBLIC_SITE_URL: value }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/)
  })

  it("doesn't check local or preview builds", () => {
    expect(() => assertProductionSiteUrl({})).not.toThrow()
    expect(() =>
      assertProductionSiteUrl({ VERCEL_ENV: "preview" }),
    ).not.toThrow()
  })
})
