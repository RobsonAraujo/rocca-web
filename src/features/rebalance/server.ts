import "server-only"

import { after, connection } from "next/server"
import { z } from "zod"

import { hasAiAccess } from "@/features/account/server"
import { verifySession } from "@/lib/auth/session"
import { type AiTokenUsage, getAiQuota, getAiTokenLog } from "@/lib/rate-limit"
import { readJsonBody } from "@/lib/validation/json-body"

import { getRebalanceDeps } from "./dependencies"
import { feedbackForError, feedbackForProblem } from "./errors"
import {
  apiError,
  type ApiError,
  type ApiResult,
  HTTP_STATUS,
} from "./feedback"
import type { CheckupOutcome } from "./checkup"
import type { ChatTurn, ExplainStyle } from "./providers/types"
import { checkupRequestSchema, scopeSchema } from "./schema"
import {
  type AnswerResult,
  answerFor,
  checkupFor,
  explainFor,
  type ExplainResult,
  type WithoutUsage,
} from "./service"

/* What app/ and other features call on the server. Client-safe pieces are in ./index.ts. */

export { PlanPage } from "./components/plan-page"
export {
  getEngineAiTier,
  getHomeCheckupForCurrentUser,
  getPlanForCurrentUser,
  isEngineConfigured,
} from "./page-data"

const LOG = "[rebalance]"
const MAX_BODY_BYTES = 4 * 1024

/**
 * POST /dashboard/checkup/run: the check-up for a scope, when the user taps
 * "Check again" (or "Check my portfolio" with AUTO_CHECKUP off). No AI.
 */
export async function handleCheckupRun(request: Request): Promise<Response> {
  await connection()
  const user = await verifySession()
  if (!user) return apiResponse(apiError("signed_out"))

  const body = await readJsonBody(request, checkupRequestSchema, MAX_BODY_BYTES)
  if (!body) return apiResponse(apiError("invalid"))

  try {
    const deps = await getRebalanceDeps()
    if (!deps) return apiResponse(apiError("engine_unavailable"))
    const result = await checkupFor(user.id, body.scope, deps)
    if (result.status === "ok" || result.status === "insufficient_data") {
      return apiResponse<CheckupOutcome>({ status: "ok", data: result })
    }
    return apiResponse(feedbackForProblem(result))
  } catch (error) {
    return apiResponse(feedbackForError(error, LOG))
  }
}

const explainRequestSchema = z.object({
  scope: scopeSchema,
  // Plain English unless the user switches it off: Rocca is for beginners.
  style: z.enum(["standard", "simple"]).default("simple"),
})

export type ExplainData = WithoutUsage<
  Extract<ExplainResult, { status: "ok" } | { status: "insufficient_data" }>
>

/** POST /dashboard/rebalance/explain: "Rocca's take", with AI (beta). */
export async function handleProposalExplain(
  request: Request,
): Promise<Response> {
  await connection()
  const user = await verifySession()
  if (!user) return apiResponse(apiError("signed_out"))

  const body = await readJsonBody(request, explainRequestSchema, MAX_BODY_BYTES)
  if (!body) return apiResponse(apiError("invalid"))

  try {
    const deps = await getRebalanceDeps()
    if (!deps) return apiResponse(apiError("engine_unavailable"))
    const denied = await gateAi(user.id)
    if (denied) return apiResponse(denied)

    const result = await explainFor(user.id, body.scope, body.style, deps)
    if (result.status === "ok") {
      const { usage, ...data } = result
      recordTokens(user.id, usage)
      return apiResponse<ExplainData>({ status: "ok", data })
    }
    if (result.status === "insufficient_data") {
      recordTokens(user.id, result.usage)
      return apiResponse<ExplainData>({
        status: "ok",
        data: { status: "insufficient_data" },
      })
    }
    return apiResponse(feedbackForProblem(result))
  } catch (error) {
    return apiResponse(feedbackForError(error, LOG))
  }
}

export type AnswerData = WithoutUsage<Extract<AnswerResult, { status: "ok" }>>

/**
 * For the Ask Rocca chat: an AI answer about the signed-in user's whole
 * portfolio. The caller has checked the session and validated `messages`;
 * this checks AI access and the daily quota. Never throws.
 */
export async function answerQuestion(
  userId: string,
  messages: ChatTurn[],
  style: ExplainStyle,
): Promise<ApiResult<AnswerData>> {
  try {
    const deps = await getRebalanceDeps()
    if (!deps) return apiError("engine_unavailable")
    const denied = await gateAi(userId)
    if (denied) return denied

    const result = await answerFor(userId, messages, style, deps)
    if (result.status !== "ok") return feedbackForProblem(result)
    const { usage, ...data } = result
    recordTokens(userId, usage)
    return { status: "ok", data }
  } catch (error) {
    return feedbackForError(error, "[guide]")
  }
}

/**
 * Counts an AI answer's tokens for the user (by provider and model), after
 * the response is sent. A failure here is logged and never reaches the user.
 */
function recordTokens(userId: string, usage: AiTokenUsage | null): void {
  if (!usage) return
  after(async () => {
    try {
      await getAiTokenLog().record(userId, usage)
    } catch (error) {
      console.error(`${LOG} Couldn't record AI token usage`, {
        name: error instanceof Error ? error.name : typeof error,
      })
    }
  })
}

let betaLogged = false

/**
 * 🚩 AI answers send holdings to the AI provider: only for users who turned
 * AI on (a beta exception to SnapTrade rule 3, docs/red-flags.md), and
 * within the daily limit.
 * The quota is counted before the call, so a request the user stops
 * waiting for still counts.
 */
async function gateAi(userId: string): Promise<ApiError | null> {
  if (!(await hasAiAccess(userId))) return apiError("ai_off")
  if (!(await getAiQuota().consume(userId))) return apiError("quota")
  if (!betaLogged) {
    betaLogged = true
    console.warn(
      "[guide] Beta: AI on; SnapTrade rule 3 approval pending (docs/snaptrade-rules.md).",
    )
  }
  return null
}

/** A route handler's answer: our envelope, never cached. */
export function apiResponse<T>(result: ApiResult<T>): Response {
  // Per-user portfolio data: never cached anywhere.
  return Response.json(result, {
    status: result.status === "ok" ? 200 : HTTP_STATUS[result.code],
    headers: { "Cache-Control": "private, no-store" },
  })
}
