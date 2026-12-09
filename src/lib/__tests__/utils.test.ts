// Reads globals.css from disk, so it runs in Node rather than jsdom.
// @vitest-environment node
import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { cn, TYPE_SCALE } from "../utils"

/**
 * The `--text-*` sizes declared in globals.css, without their sub-properties.
 * Once each: a theme scope may override a size it already declared.
 */
function typeScaleInCss() {
  const css = readFileSync(
    new URL("../../app/globals.css", import.meta.url),
    "utf8",
  )
  const names = [...css.matchAll(/--text-([a-z-]+?):/g)]
    .map(([, name]) => name)
    .filter((name): name is string => !!name && !name.includes("--"))
  return [...new Set(names)]
}

describe("cn", () => {
  it("knows every type size in globals.css", () => {
    expect([...TYPE_SCALE].sort()).toEqual(typeScaleInCss().sort())
  })

  it.each(TYPE_SCALE)(
    "treats text-%s as a size: it replaces sizes and keeps colors",
    (size) => {
      expect(cn("text-sm text-muted-foreground", `text-${size}`)).toBe(
        `text-muted-foreground text-${size}`,
      )
      expect(cn(`text-${size}`, "text-2xl")).toBe("text-2xl")
    },
  )

  it("still resolves Tailwind's own conflicts", () => {
    expect(cn("px-2 py-1", "p-4")).toBe("p-4")
    expect(cn("text-foreground", "text-brand")).toBe("text-brand")
  })
})
