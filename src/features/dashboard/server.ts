import "server-only"

import { connection } from "next/server"

import { apiError } from "@/features/rebalance"
import { answerQuestion, apiResponse } from "@/features/rebalance/server"
import { verifySession } from "@/lib/auth/session"
import { readJsonBody } from "@/lib/validation/json-body"

import { askRequestSchema, MAX_QUESTION_LENGTH, MAX_TURNS } from "./schema"

/* What app/ calls on the server. Client-safe pieces are in ./index.ts. */

export { GuideDialogSection } from "./components/guide-sections"
export { HomeGuideSection } from "./components/home-sections"

/** Room for MAX_TURNS turns of MAX_QUESTION_LENGTH characters, as UTF-8. */
const MAX_BODY_BYTES = MAX_TURNS * MAX_QUESTION_LENGTH * 4 + 1024

/**
 * POST /dashboard/guide/ask: one question to Ask Rocca. Checks the session
 * and the request here; AI access and the daily limit are checked by
 * `answerQuestion`. Nothing is stored: the conversation lives in the
 * browser only.
 */
export async function handleGuideAsk(request: Request): Promise<Response> {
  await connection()
  const user = await verifySession()
  if (!user) return apiResponse(apiError("signed_out"))

  const body = await readJsonBody(request, askRequestSchema, MAX_BODY_BYTES)
  if (!body) return apiResponse(apiError("invalid"))

  return apiResponse(await answerQuestion(user.id, body.messages, body.style))
}
