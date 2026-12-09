import {
  ActivityIcon,
  ChartPieIcon,
  LandmarkIcon,
  ScissorsIcon,
} from "lucide-react"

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
 * Where the agent will talk to the user: the Forest panel beside the
 * portfolio, the one place Rocca speaks in its own voice. It says what mode
 * it's in, opens with what it can do, and offers starters as ruled rows.
 * Nothing is wired yet (controls are disabled) and it invents no advice.
 */
export function RoccaGuide({ name = null }: { name?: string | null }) {
  const firstName = name?.trim().split(/\s+/)[0] || null

  return (
    <section
      aria-label={copy.title}
      className="grid gap-6 rounded-xl bg-forest p-5 text-forest-foreground sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-eyebrow uppercase">
          <BrandMark className="size-5 text-lichen" />
          {copy.title}
        </p>
        <Badge
          aria-label={copy.modeLabel}
          className="h-6 gap-2 bg-lichen/15 px-2 font-mono text-lichen uppercase"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-lichen" />
          {copy.mode}
        </Badge>
      </div>

      <div className="grid gap-3">
        <h2 className="font-display text-section text-balance">
          {copy.greeting}
        </h2>
        <p className="text-sm text-pretty text-forest-muted">{copy.body}</p>
      </div>

      {/* Sample opening turn: shows the chat metaphor without answering. */}
      <p className="border-l-2 border-lichen pl-3 text-base leading-relaxed text-pretty">
        {copy.intro(firstName)}
      </p>

      <div className="grid gap-2">
        <GuideComposer />
        <p className="font-mono text-xs text-forest-muted">
          <span className="text-lichen">{copy.soon}</span>
          {" · "}
          {copy.soonNote}
        </p>
      </div>

      <ul className="divide-y divide-forest-foreground/15 border-y border-forest-foreground/15">
        {copy.starters.map((question, index) => {
          const Icon = starterIcons[index] ?? ActivityIcon
          return (
            <li key={question}>
              <button
                type="button"
                disabled
                className="flex min-h-12 w-full items-center gap-3 py-2 text-left text-sm text-forest-foreground/75 disabled:cursor-not-allowed"
              >
                <Icon aria-hidden className="size-4 shrink-0 text-lichen" />
                {question}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
