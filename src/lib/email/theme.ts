/**
 * Brand colors for email HTML. Email clients don't support CSS variables or
 * oklch(), so these are the production (App) `globals.css` tokens
 * converted to hex. The only place hex colors are allowed: theme.test.ts
 * fails if they drift from the tokens.
 */
export const emailColors = {
  canvas: "#eef1f0",
  card: "#ffffff",
  foreground: "#0f1612",
  mutedForeground: "#58605c",
  muted: "#ecefee",
  border: "#dde1df",
  brand: "#007d53",
  brandForeground: "#fbfaf8",
} as const

/** The app's font isn't available in inboxes; each client uses its own system font. */
export const emailFont =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
