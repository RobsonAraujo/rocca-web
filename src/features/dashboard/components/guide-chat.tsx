"use client"

import {
  ActivityIcon,
  ChartPieIcon,
  LandmarkIcon,
  ScaleIcon,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { routes } from "@/config/routes"
import {
  type AiTierStatus,
  type AiTiming,
  type ChatBlock,
  FREE_TIER_NOTE,
  type Proposal,
  readApiResult,
} from "@/features/rebalance"
import { useAbortablePost } from "@/hooks/use-abortable-post"

import { dashboardContent } from "../content"
import { historyFor, type Turn } from "../conversation"

import { useAiAccess } from "./ai-access"
import { GuideComposer } from "./guide-composer"
import { GuideTurn } from "./guide-turn"

const copy = dashboardContent.guide

/** One icon per starter, in `copy.starters` order. */
const starterIcons = [
  ActivityIcon,
  ChartPieIcon,
  ScaleIcon,
  LandmarkIcon,
] as const

/**
 * The clock, read only from event handlers. A module function, because
 * `ask` also reaches GuideTurn as `onRetry` and the compiler can't tell
 * that prop only runs on a click.
 */
function now(): number {
  return Date.now()
}

type AnswerData = {
  answer: string | null
  show: ChatBlock[]
  proposal: Proposal | null
  ai: AiTiming
}

/**
 * The Ask Rocca conversation. Questions go to our server, which checks AI
 * access and the daily limit, reads the portfolio live and asks the engine.
 * The conversation stays in this component: nothing is stored, and leaving
 * the page clears it.
 */
export function GuideChat({
  firstName,
  aiTier,
  available,
}: {
  firstName: string | null
  aiTier: AiTierStatus
  /** False when the engine isn't configured on this server. */
  available: boolean
}) {
  const { enabled } = useAiAccess()
  const [turns, setTurns] = useState<Turn[]>([])
  const [draft, setDraft] = useState("")
  const [simple, setSimple] = useState(false)
  const { post, abort } = useAbortablePost()
  const counter = useRef(0)
  const log = useRef<HTMLOListElement>(null)
  const busy = turns.some(
    (turn) => turn.role === "assistant" && turn.status === "pending",
  )
  const canAsk = available && enabled

  // Keeps the newest turn in view inside the log, without scrolling the page.
  useEffect(() => {
    const element = log.current
    if (element && turns.length > 0) element.scrollTop = element.scrollHeight
  }, [turns])

  async function ask(question: string, previous: Turn[] = turns) {
    const text = question.trim()
    if (!text || busy || !canAsk) return
    const startedAt = now()
    const id = () => `turn-${(counter.current += 1)}`
    const answerId = id()
    const messages = historyFor(previous, text)
    setTurns([
      ...previous,
      { id: id(), role: "user", content: text },
      { id: answerId, role: "assistant", status: "pending", startedAt },
    ])
    setDraft("")

    const result = readApiResult<AnswerData>(
      await post(routes.guideAsk, {
        messages,
        style: simple ? "simple" : "standard",
      }),
    )
    const settle = (turn: Turn) =>
      setTurns((current) => current.map((t) => (t.id === answerId ? turn : t)))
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
    void ask(question, index >= 0 ? turns.slice(0, index) : turns)
  }

  const note = !available ? copy.unavailable : !enabled ? copy.aiOff : null

  return (
    <div className="grid gap-4">
      <ol
        ref={log}
        role="log"
        aria-label={copy.conversationLabel}
        aria-live="polite"
        className="grid max-h-[32rem] gap-3 overflow-y-auto overscroll-contain"
      >
        <li className="rounded-2xl rounded-tl-md bg-forest-raised px-4 py-3 text-sm leading-relaxed text-pretty">
          {copy.intro(firstName)}
          {note && <span className="mt-1 block text-lichen">{note}</span>}
        </li>
        {turns.map((turn) => (
          <GuideTurn
            key={turn.id}
            turn={turn}
            aiTier={aiTier}
            onStop={abort}
            onRetry={retry}
          />
        ))}
      </ol>

      {turns.length === 0 && (
        <ul className="flex flex-wrap gap-2">
          {copy.starters.map((question, index) => {
            const Icon = starterIcons[index] ?? ActivityIcon
            return (
              <li key={question}>
                <button
                  type="button"
                  disabled={!canAsk}
                  onClick={() => void ask(question)}
                  className="flex min-h-10 items-center gap-2 rounded-full border border-forest-foreground/15 px-3.5 py-2 text-left text-sm text-forest-foreground/80 transition-colors not-disabled:hover:border-lichen/50 not-disabled:hover:text-forest-foreground focus-visible:ring-3 focus-visible:ring-lichen/50 focus-visible:outline-none disabled:cursor-not-allowed"
                >
                  <Icon aria-hidden className="size-4 shrink-0 text-lichen" />
                  {question}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div className="grid gap-2">
        <GuideComposer
          value={draft}
          onChange={setDraft}
          onSubmit={() => void ask(draft)}
          disabled={!canAsk}
          busy={busy}
          simple={simple}
          onSimpleChange={setSimple}
        />
        <p className="px-1 text-xs text-forest-muted">
          {copy.footnote}
          {canAsk && aiTier === "free" && (
            <span className="block">{FREE_TIER_NOTE}</span>
          )}
        </p>
      </div>
    </div>
  )
}
