import { apiError, type ApiError, type FeedbackCode } from "./feedback"
import { EngineError, type EngineErrorKind } from "./providers/types"
import type { InputProblem } from "./service"

const CODE_FOR_KIND: Record<EngineErrorKind, FeedbackCode> = {
  unavailable: "engine_unavailable",
  unauthorized: "engine_unavailable",
  invalid_response: "engine_unavailable",
  internal: "generic",
  invalid_input: "generic",
  prices_missing: "prices_missing",
  ai_not_configured: "ai_not_configured",
  ai_rate_limited: "ai_rate_limited",
  ai_provider_error: "ai_error",
  timeout: "timeout",
}

/** Kinds that mean our setup or our code is wrong, not a busy provider. */
const OUR_FAULT = new Set<EngineErrorKind>([
  "unauthorized",
  "invalid_input",
  "invalid_response",
  "internal",
])

/**
 * Logs a failed engine request without anything from the portfolio and
 * returns what the client is told. Engine errors map by kind; anything else
 * came from reading the brokerage or our database.
 */
export function feedbackForError(error: unknown, prefix: string): ApiError {
  if (error instanceof EngineError) {
    const log = OUR_FAULT.has(error.kind) ? console.error : console.warn
    log(`${prefix} The engine request failed`, error.toLog())
    return apiError(CODE_FOR_KIND[error.kind], error.retryAfterSeconds)
  }
  if (error instanceof PortfolioReadError) {
    console.error(
      `${prefix} Couldn't read the portfolio`,
      logDetails(error.cause),
    )
    return apiError("brokerage_unavailable")
  }
  console.error(`${prefix} Unexpected failure`, logDetails(error))
  return apiError("generic")
}

/** Reading the live portfolio failed (SnapTrade, or our credentials table). */
export class PortfolioReadError extends Error {
  constructor(cause: unknown) {
    super("Couldn't read the portfolio", { cause })
    this.name = "PortfolioReadError"
  }
}

export function feedbackForProblem(problem: InputProblem): ApiError {
  return apiError(problem.status)
}

/**
 * Safe fields only: adapters' errors expose `toLog()`; anything else logs
 * its name and message, which our code writes without user data.
 */
function logDetails(error: unknown): Record<string, unknown> {
  if (
    typeof error === "object" &&
    error !== null &&
    "toLog" in error &&
    typeof error.toLog === "function"
  ) {
    return error.toLog() as Record<string, unknown>
  }
  if (error instanceof Error)
    return { name: error.name, message: error.message }
  return { error: typeof error }
}
