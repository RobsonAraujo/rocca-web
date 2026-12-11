import "server-only"

import { connection } from "next/server"
import { z } from "zod"

import { hasAiAccess } from "@/features/account/server"
import { verifySession } from "@/lib/auth/session"
import { getAiQuota } from "@/lib/rate-limit"
import { readJsonBody } from "@/lib/validation/json-body"

import { getRebalanceDeps } from "./dependencies"
import { feedbackForError, feedbackForProblem } from "./errors"
import {
  apiError,
  type ApiError,
  type ApiResult,
  HTTP_STATUS,
} from "./feedback"
import type { ProposalOutcome } from "./proposal"
import type { ChatTurn, ExplainStyle } from "./providers/types"
import { proposalRequestSchema, scopeSchema } from "./schema"
import {
  type AnswerResult,
  answerFor,
  explainFor,
  type ExplainResult,
  proposeFor,
} from "./service"

/* What app/ and other features call on the server. Client-safe pieces are in ./index.ts. */

export { PlanPage } from "./components/plan-page"
export { RebalancePage } from "./components/rebalance-page"
export {
  getEngineAiTier,
  getPlanForCurrentUser,
  getScopeOptionsForCurrentUser,
  isEngineConfigured,
} from "./page-data"

const LOG = "[rebalance]"
const MAX_BODY_BYTES = 4 * 1024

/** POST /dashboard/rebalance/run: proposed trades for a scope. No AI. */
export async function handleProposalRun(request: Request): Promise<Response> {
  await connection()
  const user = await verifySession()
  if (!user) return apiResponse(apiError("signed_out"))

  const body = await readJsonBody(
    request,
    proposalRequestSchema,
    MAX_BODY_BYTES,
  )
  if (!body) return apiResponse(apiError("invalid"))

  try {
    const deps = await getRebalanceDeps()
    if (!deps) return apiResponse(apiError("engine_unavailable"))
    const result = await proposeFor(user.id, body.scope, deps)
    if (result.status === "ok" || result.status === "insufficient_data") {
      return apiResponse<ProposalOutcome>({ status: "ok", data: result })
    }
    return apiResponse(feedbackForProblem(result))
  } catch (error) {
    return apiResponse(feedbackForError(error, LOG))
  }
}

const explainRequestSchema = z.object({
  scope: scopeSchema,
  style: z.enum(["standard", "simple"]).default("standard"),
})

export type ExplainData = Extract<
  ExplainResult,
  { status: "ok" } | { status: "insufficient_data" }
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
    if (result.status === "ok" || result.status === "insufficient_data") {
      return apiResponse<ExplainData>({ status: "ok", data: result })
    }
    return apiResponse(feedbackForProblem(result))
  } catch (error) {
    return apiResponse(feedbackForError(error, LOG))
  }
}

export type AnswerData = Extract<AnswerResult, { status: "ok" }>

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
    if (result.status === "ok") return { status: "ok", data: result }
    return feedbackForProblem(result)
  } catch (error) {
    return feedbackForError(error, "[guide]")
  }
}

let betaLogged = false

/**
 * AI answers send holdings to the AI provider: only for users who turned AI
 * on (a beta exception to SnapTrade rule 3), and within the daily limit.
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
