import { z } from "zod"

import type { PostOutcome } from "@/hooks/use-abortable-post"

/*
 * What went wrong, as one code per thing the user can understand and act on.
 * Route handlers send `{ status: "error", code, retryAfterSeconds }`; the
 * client looks the code up in `rebalanceContent.feedback`. Never the
 * engine's own message: it can carry internal details.
 */

export const FEEDBACK_CODES = [
  "signed_out",
  "invalid",
  "engine_unavailable",
  "brokerage_unavailable",
  "not_connected",
  "account_not_found",
  "holdings_unavailable",
  "prices_missing",
  "ai_off",
  "quota",
  "ai_rate_limited",
  "ai_not_configured",
  "ai_error",
  "timeout",
  "offline",
  "generic",
] as const

export type FeedbackCode = (typeof FEEDBACK_CODES)[number]

export type ApiError = {
  status: "error"
  code: FeedbackCode
  /** How long to wait before trying again, when we know. */
  retryAfterSeconds: number | null
}

export type ApiResult<T> = { status: "ok"; data: T } | ApiError

const errorEnvelopeSchema = z.object({
  status: z.literal("error"),
  code: z.enum(FEEDBACK_CODES),
  retryAfterSeconds: z.number().nonnegative().nullable().catch(null),
})

/**
 * Reads one of our route handlers' answers. The ok payload comes from our
 * own server, which built it from validated data; anything unexpected
 * becomes "generic".
 */
export function readApiResult<T>(
  outcome: PostOutcome,
): ApiResult<T> | { status: "aborted" } {
  if (outcome.kind === "aborted") return { status: "aborted" }
  if (outcome.kind === "network") return apiError("offline")

  const error = errorEnvelopeSchema.safeParse(outcome.body)
  if (error.success) return error.data

  const body = outcome.body
  if (
    outcome.status === 200 &&
    typeof body === "object" &&
    body !== null &&
    "status" in body &&
    body.status === "ok" &&
    "data" in body
  ) {
    return { status: "ok", data: body.data as T }
  }
  return apiError("generic")
}

export function apiError(
  code: FeedbackCode,
  retryAfterSeconds: number | null = null,
): ApiError {
  return { status: "error", code, retryAfterSeconds }
}

/** The HTTP status each code goes out with. */
export const HTTP_STATUS: Record<FeedbackCode, number> = {
  signed_out: 401,
  invalid: 400,
  engine_unavailable: 503,
  brokerage_unavailable: 503,
  not_connected: 409,
  account_not_found: 404,
  holdings_unavailable: 503,
  prices_missing: 503,
  ai_off: 403,
  quota: 429,
  ai_rate_limited: 429,
  ai_not_configured: 503,
  ai_error: 502,
  timeout: 504,
  offline: 503,
  generic: 500,
}

/** "about 45 seconds", "about 3 minutes", "about 2 hours". */
export function formatWait(seconds: number): string {
  if (seconds < 90)
    return `about ${Math.max(5, Math.round(seconds / 5) * 5)} seconds`
  const minutes = Math.round(seconds / 60)
  if (minutes < 90) return `about ${minutes} minutes`
  return `about ${Math.round(minutes / 60)} hours`
}
