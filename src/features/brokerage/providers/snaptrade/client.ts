import "server-only"

import { z } from "zod"

import {
  BrokerageProviderError,
  type BrokerageProviderErrorKind,
  type ProviderUser,
} from "../types"

import { canonicalJson, signRequest } from "./signature"

export const SNAPTRADE_API_URL = "https://api.snaptrade.com"

const REQUEST_TIMEOUT_MS = 15_000
/** Below this many requests left in the minute, warn: the limit is shared by all users. */
const LOW_RATE_LIMIT = 25

export type SnapTradeClientConfig = {
  clientId: string
  consumerKey: string
  fetch?: typeof fetch
  /** Unix time in milliseconds. */
  now?: () => number
  baseUrl?: string
}

export type SnapTradeRequest = {
  /** A name for logs, e.g. "listAccounts". Never the path: it holds ids. */
  operation: string
  method: "GET" | "POST" | "DELETE"
  path: string
  /** Acts as this user: adds `userId` and `userSecret` to the query. */
  user?: ProviderUser
  query?: Record<string, string>
  body?: Record<string, unknown>
}

const errorBodySchema = z
  .object({
    code: z.union([z.string(), z.number()]).optional(),
    default_code: z.union([z.string(), z.number()]).optional(),
  })
  .partial()

/**
 * Signed requests to SnapTrade's API. Returns the parsed JSON body; the
 * adapter validates it. Errors are `BrokerageProviderError`s that never
 * contain the URL: its query string carries the user's secret.
 */
export function createSnapTradeClient(config: SnapTradeClientConfig) {
  const fetchImpl = config.fetch ?? fetch
  const now = config.now ?? Date.now
  const baseUrl = config.baseUrl ?? SNAPTRADE_API_URL

  return async function request(req: SnapTradeRequest): Promise<unknown> {
    const params = new URLSearchParams({
      clientId: config.clientId,
      timestamp: String(Math.floor(now() / 1000)),
    })
    if (req.user) {
      params.set("userId", req.user.providerUserId)
      params.set("userSecret", req.user.secret)
    }
    for (const [key, value] of Object.entries(req.query ?? {})) {
      params.set(key, value)
    }
    const query = params.toString()
    const body = req.body === undefined ? undefined : canonicalJson(req.body)

    let response: Response
    try {
      response = await fetchImpl(`${baseUrl}${req.path}?${query}`, {
        method: req.method,
        headers: {
          Accept: "application/json",
          Signature: signRequest(
            { content: req.body ?? null, path: req.path, query },
            config.consumerKey,
          ),
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        },
        body,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (error) {
      // The cause of a fetch failure can quote the URL, secret included.
      throw new BrokerageProviderError(
        "network",
        `SnapTrade ${req.operation}: no response`,
        { cause: error instanceof Error ? error.name : undefined },
      )
    }

    const requestId = response.headers.get("x-request-id")
    warnIfRateLimitLow(response, req.operation)

    const text = await response.text()
    const json = parseJson(text)

    if (!response.ok) {
      const parsed = errorBodySchema.safeParse(json)
      const code = parsed.success
        ? (parsed.data.code ?? parsed.data.default_code)
        : undefined
      throw new BrokerageProviderError(
        kindForStatus(response.status),
        `SnapTrade ${req.operation} failed with HTTP ${response.status}`,
        {
          status: response.status,
          code: code === undefined ? null : String(code),
          requestId,
        },
      )
    }

    if (json === undefined) {
      throw new BrokerageProviderError(
        "invalid_response",
        `SnapTrade ${req.operation}: the response isn't JSON`,
        { status: response.status, requestId },
      )
    }
    return json
  }
}

export type SnapTradeRequestFn = ReturnType<typeof createSnapTradeClient>

function parseJson(text: string): unknown {
  if (text.trim() === "") return undefined
  try {
    return JSON.parse(text) as unknown
  } catch {
    // Not JSON (e.g. an HTML error page from a proxy): the caller decides.
    return undefined
  }
}

function kindForStatus(status: number): BrokerageProviderErrorKind {
  if (status === 429) return "rate_limited"
  if (status === 401 || status === 403) return "unauthorized"
  if (status === 404) return "not_found"
  if (status >= 500) return "unavailable"
  return "rejected"
}

function warnIfRateLimitLow(response: Response, operation: string) {
  const remaining = Number(response.headers.get("x-ratelimit-remaining"))
  if (
    response.headers.has("x-ratelimit-remaining") &&
    remaining < LOW_RATE_LIMIT
  ) {
    console.warn(
      `[brokerage] SnapTrade rate limit low after ${operation}: ${remaining} requests left this minute`,
    )
  }
}
