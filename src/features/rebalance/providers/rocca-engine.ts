import "server-only"

import type { z } from "zod"

import {
  chatReplySchema,
  errorBodySchema,
  explanationSchema,
  healthSchema,
  recommendationSchema,
} from "./engine-schemas"
import {
  EngineError,
  type EngineErrorKind,
  type PortfolioEngine,
} from "./types"

/** No AI: the engine answers in a few seconds, more on a cold start. */
const PROPOSE_TIMEOUT_MS = 30_000
/**
 * With AI. The engine gives an AI call about 75 s in all (free tiers make
 * us wait our turn); this leaves room for it to answer before we give up.
 */
const AI_TIMEOUT_MS = 90_000
const HEALTH_TIMEOUT_MS = 5_000

export type RoccaEngineConfig = {
  /** e.g. http://127.0.0.1:8000 locally, https://… in production. */
  baseUrl: string
  apiKey: string | undefined
  fetch?: typeof fetch
}

/** The engine's error codes (rocca-engine/api/schemas.py, ErrorOut). */
const KIND_FOR_CODE: Record<string, EngineErrorKind> = {
  unauthorized: "unauthorized",
  invalid_input: "invalid_input",
  prices_missing: "prices_missing",
  ai_not_configured: "ai_not_configured",
  ai_rate_limited: "ai_rate_limited",
  ai_provider_error: "ai_provider_error",
  internal: "internal",
}

/**
 * The Rocca engine over HTTP, server to server: the browser never calls it.
 * Never logs or throws anything from the bodies; they hold the portfolio.
 */
export function createRoccaEngine(config: RoccaEngineConfig): PortfolioEngine {
  const fetchImpl = config.fetch ?? fetch
  const baseUrl = config.baseUrl.replace(/\/+$/, "")

  async function call<T extends z.ZodType>(
    operation: string,
    path: string,
    schema: T,
    options: { body?: unknown; timeoutMs: number },
  ): Promise<z.infer<T>> {
    let response: Response
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method: options.body === undefined ? "GET" : "POST",
        headers: {
          Accept: "application/json",
          ...(config.apiKey ? { "X-API-Key": config.apiKey } : {}),
          ...(options.body === undefined
            ? {}
            : { "Content-Type": "application/json" }),
        },
        body:
          options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: AbortSignal.timeout(options.timeoutMs),
      })
    } catch (error) {
      // A DOMException isn't always an Error subclass: read its name only.
      const name = errorName(error)
      const timedOut = name === "TimeoutError" || name === "AbortError"
      throw new EngineError(
        timedOut ? "timeout" : "unavailable",
        `Engine ${operation}: ${timedOut ? "timed out" : "no response"}`,
        { cause: name },
      )
    }

    const json = await readJson(response)

    if (!response.ok) {
      const parsed = errorBodySchema.safeParse(json)
      const code = parsed.success ? parsed.data.code : undefined
      throw new EngineError(
        (code ? KIND_FOR_CODE[code] : undefined) ??
          kindForStatus(response.status),
        `Engine ${operation} failed with HTTP ${response.status}`,
        {
          status: response.status,
          retryAfterSeconds: parsed.success
            ? (parsed.data.retry_after_seconds ?? null)
            : null,
        },
      )
    }

    const parsed = schema.safeParse(json)
    if (!parsed.success) {
      throw new EngineError(
        "invalid_response",
        `Engine ${operation}: unexpected response`,
        // Only the paths: the issues could quote portfolio values.
        {
          status: response.status,
          cause: parsed.error.issues.map((issue) => issue.path.join(".")),
        },
      )
    }
    return parsed.data
  }

  return {
    propose(input) {
      return call("propose", "/recommendations", recommendationSchema, {
        body: { ...input, explain: false },
        timeoutMs: PROPOSE_TIMEOUT_MS,
      })
    },

    async explain(input, style) {
      const out = await call(
        "explain",
        "/recommendations",
        recommendationSchema.extend({
          client_explanation: explanationSchema.shape.text,
          client_explanation_checks: explanationSchema.shape.checks,
          ai: explanationSchema.shape.ai,
        }),
        {
          body: { ...input, explain: true, explain_style: style },
          timeoutMs: AI_TIMEOUT_MS,
        },
      )
      const {
        client_explanation: text,
        client_explanation_checks: checks,
        ai,
        ...recommendation
      } = out
      return { recommendation, explanation: { text, checks, ai } }
    },

    chat(input, messages, options) {
      return call("chat", "/chat", chatReplySchema, {
        body: {
          ...input,
          messages,
          style: options.style,
          portfolio_label: options.portfolioLabel,
        },
        timeoutMs: AI_TIMEOUT_MS,
      })
    },

    health() {
      return call("health", "/health", healthSchema, {
        timeoutMs: HEALTH_TIMEOUT_MS,
      })
    },
  }
}

function errorName(error: unknown): string | undefined {
  return typeof error === "object" &&
    error !== null &&
    "name" in error &&
    typeof error.name === "string"
    ? error.name
    : undefined
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text.trim() === "") return undefined
  try {
    return JSON.parse(text) as unknown
  } catch {
    // Not JSON (e.g. a proxy's HTML error page): the caller decides.
    return undefined
  }
}

function kindForStatus(status: number): EngineErrorKind {
  if (status === 401 || status === 403) return "unauthorized"
  if (status === 409) return "prices_missing"
  if (status === 422) return "invalid_input"
  if (status === 504) return "timeout"
  if (status >= 500) return "unavailable"
  return "invalid_response"
}
