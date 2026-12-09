import {
  ActivityIcon,
  ChartPieIcon,
  LandmarkIcon,
  ScissorsIcon,
} from "lucide-react"
import type { CSSProperties } from "react"

import { BrandMark } from "@/components/layout/logo"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"
import { firstName as firstNameOf } from "../first-name"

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
 * Where the agent will talk to the user: a Forest card beside the
 * portfolio, the one place Rocca speaks in its own voice, drawn like a chat
 * screen. It says what mode it's in, lists what it's allowed to do, opens
 * with a greeting and offers starters as chips. Nothing is wired yet
 * (controls are disabled) and it invents no advice.
 */
export function RoccaGuide({ name = null }: { name?: string | null }) {
  const firstName = firstNameOf(name)

  return (
    <section
      aria-label={copy.title}
      className="grid animate-rise gap-5 rounded-xl bg-forest p-5 text-forest-foreground sm:p-6"
      style={{ "--i": 2 } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2.5 font-mono text-eyebrow uppercase">
          <BrandMark className="size-5 text-lichen" />
          {copy.title}
        </p>
        <Badge
          aria-label={copy.modeLabel}
          className="h-6 gap-2 bg-lichen/15 px-2.5 font-mono text-lichen uppercase"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-lichen" />
          {copy.mode}
        </Badge>
      </div>

      <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance">
        {copy.greeting}
      </h2>

      <Permissions />

      {/* Sample opening turn: shows the chat metaphor without answering. */}
      <p className="rounded-2xl rounded-tl-md bg-forest-raised px-4 py-3 text-sm leading-relaxed text-pretty">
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
                className="flex min-h-10 items-center gap-2 rounded-full border border-forest-foreground/15 px-3.5 py-2 text-left text-sm text-forest-foreground/80 disabled:cursor-not-allowed"
              >
                <Icon aria-hidden className="size-4 shrink-0 text-lichen" />
                {question}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="grid gap-2">
        <GuideComposer />
        <p className="px-1 text-xs text-forest-muted">
          <span className="font-medium text-lichen">{copy.soon}</span>
          {" · "}
          {copy.soonNote}
        </p>
      </div>
    </section>
  )
}

/**
 * The agent's permissions as a ruled list: the action in mono, what it
 * covers, and whether it's on. Today only reading is.
 */
function Permissions() {
  const { label, on, off, rows } = copy.permissions
  return (
    <ul
      aria-label={label}
      className="grid border-y border-forest-foreground/15 text-sm"
    >
      {rows.map((row) => (
        <li
          key={row.action}
          className="flex items-center gap-3 border-t border-forest-foreground/15 py-2 first:border-t-0"
        >
          <span className="w-12 shrink-0 font-mono text-eyebrow text-forest-muted uppercase">
            {row.action}
          </span>
          <span className="min-w-0 flex-1 truncate">{row.what}</span>
          <span
            className={cn(
              "flex shrink-0 items-center gap-1.5 font-mono text-eyebrow uppercase",
              row.on ? "text-lichen" : "text-forest-muted",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full",
                row.on ? "bg-lichen" : "border border-forest-muted",
              )}
            />
            {row.on ? on : off}
          </span>
        </li>
      ))}
    </ul>
  )
}
