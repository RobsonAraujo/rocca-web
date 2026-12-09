/** The first word of a full name, for a friendly greeting. Null if none. */
export function firstName(name: string | null): string | null {
  return name?.trim().split(/\s+/)[0] || null
}
