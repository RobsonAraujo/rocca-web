import type {
  EngineChatReply,
  EngineCheckup,
  EngineExplanation,
  EngineHealth,
  EngineRecommendation,
} from "./engine-schemas"

/*
 * The portfolio engine: turns holdings and a plan into proposed trades, and
 * answers questions about them with AI. One adapter per engine (today the
 * Rocca engine over HTTP); the service only talks to this interface.
 */

/** A position in SnapTrade's positions/all shape, which the engine reads. */
export type EnginePosition = {
  instrument: { symbol: string; kind: string; currency: string }
  /** Exact decimal text. */
  units: string
  /** Exact decimal text; left out when unknown (the engine uses its prices). */
  price?: string
  currency: string
}

export type EnginePreferences = {
  risk_profile: string
  targets: Record<string, number>
  untargeted_holdings: "sell" | "keep"
  limits?: { max_weight: number }
  locked: string[]
}

/** What every engine call takes: holdings of the scope and the user's plan. */
export type EngineInput = {
  positions: { results: EnginePosition[] }
  balances: { currency: { code: string }; cash: number }[]
  preferences: EnginePreferences
}

export type ExplainStyle = "standard" | "simple"

export type ChatTurn = { role: "user" | "assistant"; content: string }

export interface PortfolioEngine {
  /**
   * A check-up (level and insights) with the proposed trades and risk. No
   * AI. Fast (a few seconds).
   */
  checkup(input: EngineInput): Promise<EngineCheckup>
  /** An AI summary of a fresh proposal. Up to a minute and a half. */
  explain(
    input: EngineInput,
    style: ExplainStyle,
  ): Promise<{
    recommendation: EngineRecommendation
    explanation: EngineExplanation
  }>
  /** An AI answer about the portfolio. Up to a minute and a half. */
  chat(
    input: EngineInput,
    messages: ChatTurn[],
    options: { style: ExplainStyle; portfolioLabel: string },
  ): Promise<EngineChatReply>
  /** Whether AI is set up and on which tier. */
  health(): Promise<EngineHealth>
}

export type EngineErrorKind =
  /** Not reachable, or answered with something that isn't the engine. */
  | "unavailable"
  /** Our API key was refused. */
  | "unauthorized"
  /** The engine couldn't read what we sent. */
  | "invalid_input"
  /** The engine has no price file yet. */
  | "prices_missing"
  | "ai_not_configured"
  | "ai_rate_limited"
  | "ai_provider_error"
  | "timeout"
  /** The response didn't match what we expect. */
  | "invalid_response"
  /** The engine failed on its side. */
  | "internal"

/**
 * Thrown by engine adapters. Carries only what's safe to log: never the
 * request or response body (both hold the user's portfolio).
 */
export class EngineError extends Error {
  readonly kind: EngineErrorKind
  readonly status: number | null
  /** How long the AI provider asked us to wait, when it said. */
  readonly retryAfterSeconds: number | null

  constructor(
    kind: EngineErrorKind,
    message: string,
    details: {
      status?: number | null
      retryAfterSeconds?: number | null
      cause?: unknown
    } = {},
  ) {
    super(message, { cause: details.cause })
    this.name = "EngineError"
    this.kind = kind
    this.status = details.status ?? null
    this.retryAfterSeconds = details.retryAfterSeconds ?? null
  }

  /** The fields to log. */
  toLog() {
    return { kind: this.kind, status: this.status }
  }
}
