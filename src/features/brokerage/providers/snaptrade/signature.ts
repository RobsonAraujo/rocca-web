import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"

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

/**
 * Python's `json.dumps(payload, sort_keys=True, separators=(",", ":"))`,
 * which is what SnapTrade signs webhooks over (docs/webhooks): our canonical
 * JSON, with non-ASCII characters escaped as `\uXXXX` like Python does.
 */
export function pythonCanonicalJson(value: unknown): string {
  return canonicalJson(value).replace(
    /[\u0080-\uffff]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`,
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

/**
 * A webhook's `Signature` header: base64 HMAC-SHA256 with the consumer key.
 * SnapTrade's own example signs the canonical JSON of the payload; we also
 * accept a signature of the raw body, in case they sign the bytes as sent.
 * Both need the key, so accepting either weakens nothing.
 */
export function isValidWebhookSignature(
  rawBody: string,
  payload: unknown,
  signature: string,
  consumerKey: string,
): boolean {
  const received = Buffer.from(signature, "base64")
  return [pythonCanonicalJson(payload), rawBody].some((content) => {
    const expected = createHmac("sha256", consumerKey).update(content).digest()
    return (
      expected.length === received.length && timingSafeEqual(expected, received)
    )
  })
}
