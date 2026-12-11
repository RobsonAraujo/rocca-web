"use client"

import { useRef, useState } from "react"

import { routes } from "@/config/routes"
import {
  type AiTiming,
  type ChatBlock,
  type Proposal,
  readApiResult,
} from "@/features/rebalance"
import { useAbortablePost } from "@/hooks/use-abortable-post"

import {
  type Conversation,
  historyFor,
  isAnswering,
  type Turn,
} from "../conversation"

type AnswerData = {
  answer: string | null
  show: ChatBlock[]
  proposal: Proposal | null
  ai: AiTiming
}

/** The oldest conversations past this many are dropped, to bound memory. */
export const MAX_CONVERSATIONS = 30

/**
 * The clock, read only from event handlers. A module function, because
 * `ask` also reaches GuideTurn as `onRetry` and the compiler can't tell
 * that prop only runs on a click.
 */
function now(): number {
  return Date.now()
}

export type GuideConversations = ReturnType<typeof useGuideConversations>

/**
 * Ask Rocca's conversations: the open one and the earlier ones, newest
 * first. Questions go to our server, which checks AI access and the daily
 * limit, reads the portfolio live and asks the engine. They live in this
 * tab only: nothing is stored, so reloading clears them (answers carry
 * portfolio numbers; docs/snaptrade-rules.md, rule 2). Answers are plain
 * English by default ("Explain simply"): Rocca is for people new to
 * investing.
 *
 * `ask` doesn't check whether AI is on: the callers know (they disable
 * themselves) and the server checks again on every question.
 */
export function useGuideConversations() {
  const [list, setList] = useState<Conversation[]>([])
  /** Null: a new conversation, created by its first question. */
  const [activeId, setActiveId] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [simple, setSimple] = useState(true)
  const { post, abort } = useAbortablePost()
  const counter = useRef(0)

  const active = list.find((conversation) => conversation.id === activeId)
  const turns = active?.turns ?? []
  const busy = isAnswering(turns)

  function update(id: string, change: (turns: Turn[]) => Turn[]) {
    setList((current) =>
      current.map((c) => (c.id === id ? { ...c, turns: change(c.turns) } : c)),
    )
  }

  /**
   * Asks in the open conversation, or starts one (`fresh`, or none open).
   * `previous` replaces the open conversation's turns (for a retry).
   */
  async function ask(
    question: string,
    options: { fresh?: boolean; previous?: Turn[] } = {},
  ) {
    const text = question.trim()
    const into = options.fresh ? undefined : active
    if (!text || (into && isAnswering(into.turns))) return
    const startedAt = now()
    const id = () => `turn-${(counter.current += 1)}`
    const conversationId = into?.id ?? `conversation-${id()}`
    const answerId = id()
    const previous = options.previous ?? into?.turns ?? []
    const messages = historyFor(previous, text)
    const turns: Turn[] = [
      ...previous,
      { id: id(), role: "user", content: text },
      { id: answerId, role: "assistant", status: "pending", startedAt },
    ]
    if (into) {
      update(conversationId, () => turns)
    } else {
      setList((current) =>
        [{ id: conversationId, title: text, turns }, ...current].slice(
          0,
          MAX_CONVERSATIONS,
        ),
      )
    }
    setActiveId(conversationId)
    setDraft("")

    const result = readApiResult<AnswerData>(
      await post(routes.guideAsk, {
        messages,
        style: simple ? "simple" : "standard",
      }),
    )
    // The answer goes to its own conversation, even if another one is open
    // by now. If that conversation was deleted, this is a no-op.
    const settle = (turn: Turn) =>
      update(conversationId, (current) =>
        current.map((t) => (t.id === answerId ? turn : t)),
      )
    if (result.status === "aborted") {
      settle({ id: answerId, role: "assistant", status: "stopped" })
    } else if (result.status === "error") {
      settle({
        id: answerId,
        role: "assistant",
        status: "error",
        error: result,
        question: text,
      })
    } else {
      const { answer, show, proposal, ai } = result.data
      settle({
        id: answerId,
        role: "assistant",
        status: "answered",
        content: answer,
        show,
        proposal,
        ai,
      })
    }
  }

  /** Asks again in place of the failed answer and its question. */
  function retry(question: string) {
    const index = turns.findLastIndex(
      (turn) => turn.role === "user" && turn.content === question,
    )
    void ask(question, {
      previous: index >= 0 ? turns.slice(0, index) : turns,
    })
  }

  /** "New chat": the open conversation stays in the list. */
  function newChat() {
    setActiveId(null)
  }

  /** Deletes a conversation, and stops waiting if it's the one answering. */
  function remove(id: string) {
    const target = list.find((conversation) => conversation.id === id)
    if (target && isAnswering(target.turns)) abort()
    setList((current) => current.filter((c) => c.id !== id))
    if (activeId === id) setActiveId(null)
  }

  return {
    list,
    activeId,
    turns,
    draft,
    setDraft,
    simple,
    setSimple,
    busy,
    ask,
    retry,
    abort,
    newChat,
    select: setActiveId,
    remove,
  }
}
