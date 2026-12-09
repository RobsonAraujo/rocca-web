/**
 * Brand colors for email HTML. Email clients don't support CSS variables or
 * oklch(), so these are the production (Strata) `globals.css` tokens
 * converted to hex. The only place hex colors are allowed: theme.test.ts
 * fails if they drift from the tokens.
 */
export const emailColors = {
  canvas: "#f2efe7",
  card: "#fefdfa",
  foreground: "#0e1c16",
  mutedForeground: "#4f5b55",
  muted: "#efede5",
  border: "#d8d6cd",
  brand: "#007d53",
  brandForeground: "#fbfaf8",
} as const

/** The app's font isn't available in inboxes; each client uses its own system font. */
export const emailFont =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
