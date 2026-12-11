"use client"

import { useEffect, useRef } from "react"

import { type AiTierStatus, FREE_TIER_NOTE } from "@/features/rebalance"

import { dashboardContent } from "../content"

import { useAiAccess } from "./ai-access"
import { GuideComposer } from "./guide-composer"
import { GuidePermissions } from "./guide-permissions"
import { useGuide } from "./guide-provider"
import { guideStarters } from "./guide-starters"
import { GuideTurn } from "./guide-turn"

const copy = dashboardContent.guide

/** The reading column, centered in the dialog like a chat app's. */
const column = "mx-auto w-full max-w-3xl px-4 sm:px-6"

/**
 * The body of the Ask Rocca dialog: the conversation scrolls on its own,
 * and the question field stays pinned at the bottom, so asking never
 * means scrolling. A new chat opens with a hello, what Rocca can do and
 * questions to start with; once asked, they make way for the conversation.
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
  const { conversations, composer } = useGuide()
  const { turns, draft, setDraft, simple, setSimple, busy, ask, retry, abort } =
    conversations
  const scroller = useRef<HTMLDivElement>(null)
  const canAsk = available && enabled

  // Keeps the newest turn in view, also when the dialog opens again or
  // another conversation is picked.
  useEffect(() => {
    const element = scroller.current
    if (element && turns.length > 0) element.scrollTop = element.scrollHeight
  }, [turns])

  const note = !available ? copy.unavailable : !enabled ? copy.aiOff : null

  return (
    <>
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-5"
      >
        <div className={`${column} grid gap-4`}>
          {turns.length === 0 && (
            <>
              <p className="rounded-2xl rounded-tl-md bg-forest-raised px-4 py-3 text-sm leading-relaxed text-pretty">
                {copy.intro(firstName)}
              </p>
              <GuidePermissions />
            </>
          )}
          {note && <p className="px-1 text-sm text-lichen">{note}</p>}

          <ol
            role="log"
            aria-label={copy.conversationLabel}
            aria-live="polite"
            className="grid gap-3 empty:-mt-4"
          >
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
            <ul
              aria-label={copy.startersLabel}
              className="grid gap-2 sm:grid-cols-2"
            >
              {guideStarters.map(({ question, Icon }) => (
                <li key={question} className="grid">
                  <button
                    type="button"
                    disabled={!canAsk}
                    onClick={() => void ask(question)}
                    className="flex min-h-12 items-center gap-3 rounded-xl border border-forest-foreground/15 px-4 py-3 text-left text-sm text-forest-foreground/85 transition-colors not-disabled:hover:border-lichen/50 not-disabled:hover:text-forest-foreground focus-visible:ring-3 focus-visible:ring-lichen/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Icon aria-hidden className="size-4 shrink-0 text-lichen" />
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-forest-foreground/10 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className={`${column} grid gap-2`}>
          <GuideComposer
            inputRef={composer}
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
    </>
  )
}
