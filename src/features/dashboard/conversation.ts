import type {
  AiTiming,
  ApiError,
  ChatBlock,
  Proposal,
} from "@/features/rebalance"

import { MAX_TURNS } from "./schema"

/** One bubble in the Ask Rocca chat. Lives in the browser only; never stored. */
export type Turn =
  | { id: string; role: "user"; content: string }
  | { id: string; role: "assistant"; status: "pending"; startedAt: number }
  | {
      id: string
      role: "assistant"
      status: "answered"
      /** Null when the engine's checks flagged the wording. */
      content: string | null
      show: ChatBlock[]
      proposal: Proposal | null
      ai: AiTiming
    }
  | {
      id: string
      role: "assistant"
      status: "error"
      error: ApiError
      question: string
    }
  | { id: string; role: "assistant"; status: "stopped" }

export type ChatMessage = { role: "user" | "assistant"; content: string }

/**
 * What to send with a new question: the earlier questions and the answers
 * that were shown, newest last, capped at MAX_TURNS. Failed, stopped and
 * flagged answers are left out, so the model never sees text we hid.
 */
export function historyFor(
  turns: readonly Turn[],
  question: string,
): ChatMessage[] {
  const messages: ChatMessage[] = []
  for (const turn of turns) {
    if (turn.role === "user") {
      messages.push({ role: "user", content: turn.content })
    } else if (turn.status === "answered" && turn.content) {
      messages.push({ role: "assistant", content: turn.content })
    }
  }
  messages.push({ role: "user", content: question })
  const recent = messages.slice(-MAX_TURNS)
  // Start on a question: an answer without its question confuses the model.
  while (recent[0]?.role === "assistant") recent.shift()
  return recent
}
