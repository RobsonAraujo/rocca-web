import { createCn } from "cn/config"

/**
 * Tailwind's own sizes plus our type scale from globals.css. Without these,
 * the merge reads `text-eyebrow` or `text-section` as a color: it would drop
 * `text-muted-foreground` and keep a smaller size beside the token.
 * lib/__tests__/utils.test.ts fails when globals.css gains a size that
 * isn't listed here.
 */
export const TYPE_SCALE = [
  "display",
  "title",
  "section",
  "card-title",
  "eyebrow",
  "hero",
  "statement",
  "wordmark",
] as const

/**
 * Joins class names and resolves Tailwind conflicts (the last one wins).
 * Every component, generated ones included, imports it from here.
 */
export const cn = createCn({
  extend: { classGroups: { "font-size": [{ text: [...TYPE_SCALE] }] } },
})
