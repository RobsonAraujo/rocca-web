/**
 * Splits copy after its first sentence, for two-tone statements: the lead
 * in ink, the rest muted. A sentence ends at . ! or ? followed by a space
 * and a capital letter or an opening quote, so "U.S. markets" stays whole.
 * Text with a single sentence comes back as the lead alone.
 */
export function splitLead(text: string): { lead: string; rest: string } {
  const match = /^([\s\S]+?[.!?])\s+(?=[A-Z"“‘(])([\s\S]+)$/.exec(text.trim())
  if (!match?.[1] || !match[2]) return { lead: text.trim(), rest: "" }
  return { lead: match[1], rest: match[2] }
}

/** A stable, URL-safe id from a heading: "How we use it" → "how-we-use-it". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
