import {
  ActivityIcon,
  ChartPieIcon,
  LandmarkIcon,
  ScissorsIcon,
} from "lucide-react"
import type { CSSProperties } from "react"

import { BrandMark } from "@/components/layout/logo"
import { Badge } from "@/components/ui/badge"

import { dashboardContent } from "../content"

import { GuideComposer } from "./guide-composer"

const copy = dashboardContent.guide

/** One icon per starter, in `copy.starters` order. */
const starterIcons = [
  LandmarkIcon,
  ChartPieIcon,
  ActivityIcon,
  ScissorsIcon,
] as const

/**
 * Where the agent will talk to the user: a dark Night card beside the
 * portfolio, the one place Rocca speaks in its own voice, drawn like a chat
 * screen. It says what mode it's in, opens with what it can do, and offers
 * starters as chips. Nothing is wired yet (controls are disabled) and it
 * invents no advice.
 */
export function RoccaGuide({ name = null }: { name?: string | null }) {
  const firstName = name?.trim().split(/\s+/)[0] || null

  return (
    <section
      aria-label={copy.title}
      className="grid animate-rise gap-5 rounded-xl bg-night p-5 text-night-foreground sm:p-6"
      style={{ "--i": 2 } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2.5 text-sm font-semibold">
          <BrandMark className="size-8" />
          {copy.title}
        </p>
        <Badge
          aria-label={copy.modeLabel}
          className="h-7 gap-2 bg-night-raised px-2.5 text-night-accent"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-night-accent" />
          {copy.mode}
        </Badge>
      </div>

      <div className="grid gap-2">
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance">
          {copy.greeting}
        </h2>
        <p className="text-sm text-pretty text-night-muted">{copy.body}</p>
      </div>

      {/* Sample opening turn: shows the chat metaphor without answering. */}
      <p className="rounded-2xl rounded-tl-md bg-night-raised px-4 py-3 text-sm leading-relaxed text-pretty">
        {copy.intro(firstName)}
      </p>

      <ul className="flex flex-wrap gap-2">
        {copy.starters.map((question, index) => {
          const Icon = starterIcons[index] ?? ActivityIcon
          return (
            <li key={question}>
              <button
                type="button"
                disabled
                className="flex min-h-10 items-center gap-2 rounded-full border border-night-foreground/15 px-3.5 py-2 text-left text-sm text-night-foreground/80 disabled:cursor-not-allowed"
              >
                <Icon
                  aria-hidden
                  className="size-4 shrink-0 text-night-accent"
                />
                {question}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="grid gap-2">
        <GuideComposer />
        <p className="px-1 text-xs text-night-muted">
          <span className="font-medium text-night-accent">{copy.soon}</span>
          {" · "}
          {copy.soonNote}
        </p>
      </div>
    </section>
  )
}
