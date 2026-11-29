import "server-only"

import { createHmac } from "node:crypto"

/*
 * SnapTrade request signing (docs.snaptrade.com/docs/request-signatures):
 * HMAC-SHA256, keyed with the consumer key, over the canonical JSON of
 * `{ content, path, query }`, sent base64-encoded in the `Signature` header.
 */

/**
 * JSON with object keys sorted at every level and no whitespace. Our bodies
 * are ASCII (ids, URLs, enums), so JavaScript's escaping matches SnapTrade's.
 */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value))
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (value === null || typeof value !== "object") return value
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, entry]) => entry !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, entry]) => [key, sortKeys(entry)]),
  )
}

export type SignedRequest = {
  /** The JSON body, or null when there's none. */
  content: unknown
  /** The path as sent, without the query string. */
  path: string
  /** The query string exactly as sent, without the leading "?". */
  query: string
}

export function signRequest(request: SignedRequest, consumerKey: string) {
  return createHmac("sha256", consumerKey)
    .update(
      canonicalJson({
        content: request.content,
        path: request.path,
        query: request.query,
      }),
    )
    .digest("base64")
}
