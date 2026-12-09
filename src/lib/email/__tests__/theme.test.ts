// Reads globals.css from disk, so it runs in Node rather than jsdom.
// @vitest-environment node
import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { emailColors } from "../theme"

/** CSS oklch() to sRGB hex (https://bottosson.github.io/posts/oklab/). */
function oklchToHex(l: number, c: number, h: number) {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ]
  return `#${linear
    .map((value) => {
      const x = Math.min(1, Math.max(0, value))
      const srgb = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
      return Math.round(srgb * 255)
        .toString(16)
        .padStart(2, "0")
    })
    .join("")}`
}

/** The oklch() custom properties of one block, as hex. First one wins. */
function readBlock(css: string, selector: string) {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) throw new Error(`${selector} not found in globals.css`)
  const block = css.slice(start, css.indexOf("\n}", start))
  const tokens = new Map<string, string>()
  for (const match of block.matchAll(
    /--([a-z-]+):\s*oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g,
  )) {
    const [, name, l, c, h] = match
    if (name && !tokens.has(name)) {
      tokens.set(name, oklchToHex(Number(l), Number(c), Number(h)))
    }
  }
  return tokens
}

/** What production renders: the production block over the base :root values. */
function readProductionTokens() {
  const css = readFileSync(
    new URL("../../../app/globals.css", import.meta.url),
    "utf8",
  )
  return new Map([
    ...readBlock(css, ":root"),
    ...readBlock(css, ':root:has([data-theme="rocca"])'),
  ])
}

describe("emailColors", () => {
  it.each([
    ["canvas", "canvas"],
    ["card", "card"],
    ["foreground", "foreground"],
    ["mutedForeground", "muted-foreground"],
    ["muted", "muted"],
    ["border", "border"],
    ["brand", "brand"],
    ["brandForeground", "brand-foreground"],
  ] as const)("%s matches --%s in globals.css", (key, token) => {
    expect(emailColors[key]).toBe(readProductionTokens().get(token))
  })
})
