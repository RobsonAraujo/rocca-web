"use client"

import { ArrowUpIcon } from "lucide-react"
import type { CSSProperties } from "react"

import { BrandMark } from "@/components/layout/logo"
import { DialogTrigger } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"

import { dashboardContent } from "../content"

import { useGuide } from "./guide-provider"
import { guideStarters } from "./guide-starters"

const copy = dashboardContent.guide

/**
 * Ask Rocca on the Overview: a compact Forest card beside the portfolio
 * that opens the chat. A starter begins a new conversation: it asks at
 * once when AI is on; when it's off, the question waits in the field,
 * next to the switch that turns AI on. The chat lives in GuideDialog.
 */
export function GuideEntry({
  canAsk,
}: {
  /** AI on for this user and the engine configured (read on the server). */
  canAsk: boolean
}) {
  const { handle, conversations } = useGuide()

  function start(question: string) {
    if (canAsk) return void conversations.ask(question, { fresh: true })
    conversations.newChat()
    conversations.setDraft(question)
  }

  return (
    <section
      aria-label={copy.title}
      className="grid animate-rise gap-4 rounded-xl bg-forest p-5 text-forest-foreground sm:p-6"
      style={{ "--i": 2 } as CSSProperties}
    >
      <p className="flex items-center gap-2.5 font-mono text-eyebrow uppercase">
        <BrandMark className="size-5 text-lichen" />
        {copy.title}
      </p>
      <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance">
        {copy.greeting}
      </h2>

      <DialogTrigger
        handle={handle}
        className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-forest-raised py-2 pr-2 pl-4 text-left text-sm text-forest-muted ring-1 ring-forest-foreground/10 transition-colors outline-none hover:text-forest-foreground focus-visible:ring-3 focus-visible:ring-lichen/50"
      >
        {copy.entry.prompt}
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-lichen text-forest"
        >
          <ArrowUpIcon className="size-4" />
        </span>
      </DialogTrigger>

      <ul
        aria-label={copy.entry.startersLabel}
        className="flex flex-wrap gap-2"
      >
        {guideStarters.map(({ question, Icon }) => (
          <li key={question}>
            <DialogTrigger
              handle={handle}
              onClick={() => start(question)}
              className="flex min-h-10 items-center gap-2 rounded-full border border-forest-foreground/15 px-3.5 py-2 text-left text-sm text-forest-foreground/80 transition-colors outline-none hover:border-lichen/50 hover:text-forest-foreground focus-visible:ring-3 focus-visible:ring-lichen/50"
            >
              <Icon aria-hidden className="size-4 shrink-0 text-lichen" />
              {question}
            </DialogTrigger>
          </li>
        ))}
      </ul>

      <p className="text-xs text-forest-muted">{copy.entry.note}</p>
    </section>
  )
}

/** The Overview card while it loads, on its own or inside the page's. */
export function GuideEntrySkeleton() {
  return (
    <div
      className="grid content-start gap-4 rounded-xl bg-forest p-6"
      aria-busy="true"
    >
      <span className="sr-only">{copy.loading}</span>
      <Skeleton className="h-5 w-28 bg-forest-foreground/10" />
      <Skeleton className="h-14 w-full bg-forest-foreground/10" />
      <Skeleton className="h-12 w-full bg-forest-foreground/10" />
      <Skeleton className="h-20 w-full bg-forest-foreground/10" />
    </div>
  )
}
