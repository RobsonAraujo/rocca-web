import {
  ActivityIcon,
  ArrowUpIcon,
  ChartPieIcon,
  GraduationCapIcon,
  LandmarkIcon,
  MicIcon,
  PlusIcon,
  ScissorsIcon,
} from "lucide-react"

import { LogoMark } from "@/components/layout/logo"
import { toneClasses } from "@/components/product/tone"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"

const copy = dashboardContent.guide

/** One icon per starter, in `copy.starters` order. */
const starterIcons = [
  LandmarkIcon,
  ChartPieIcon,
  ActivityIcon,
  ScissorsIcon,
] as const

/**
 * Where the agent will talk to the user. ChatGPT-style empty state at the
 * top of the dashboard: an opening message, a large composer with toolbar
 * chrome, and starters. A bottom rule separates this chat zone from the
 * portfolio below. Nothing is wired yet — controls are disabled — and it
 * invents no advice.
 */
export function RoccaGuide({ name = null }: { name?: string | null }) {
  const firstName = name?.trim().split(/\s+/)[0] || null

  return (
    <section
      aria-label={copy.title}
      className="border-b border-border pb-10 sm:pb-12"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col">
        <div className="flex flex-col items-center text-center">
          <span className="grid size-12 place-items-center rounded-full bg-brand">
            <LogoMark className="size-7 text-brand-foreground" />
          </span>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <p className="text-eyebrow text-muted-foreground uppercase">
              {copy.title}
            </p>
            <Badge
              aria-label={copy.modeLabel}
              className={cn(
                "h-6 gap-2 px-2.5 text-xs",
                toneClasses.control.tile,
              )}
            >
              <span
                aria-hidden
                className="size-2 rounded-full bg-control ring-4 ring-control/15"
              />
              {copy.mode}
            </Badge>
          </div>

          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {copy.greeting}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-pretty text-muted-foreground">
            {copy.body}
          </p>
        </div>

        {/* Sample opening turn: shows the chat metaphor without answering. */}
        <div className="mt-8 flex items-start gap-3">
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand">
            <LogoMark className="size-4 text-brand-foreground" />
          </span>
          <p className="text-[15px] leading-relaxed text-pretty">
            {copy.intro(firstName)}
          </p>
        </div>

        <div
          aria-disabled="true"
          className="mt-8 rounded-3xl border border-border bg-card p-2 shadow-soft"
        >
          <label htmlFor="rocca-guide-input" className="sr-only">
            {copy.inputLabel}
          </label>
          <textarea
            id="rocca-guide-input"
            rows={1}
            disabled
            placeholder={copy.placeholder}
            className="field-sizing-content max-h-40 min-h-14 w-full resize-none bg-transparent px-4 py-3 text-base leading-relaxed outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled
                aria-label={copy.attach}
                className="size-8 rounded-full text-muted-foreground"
              >
                <PlusIcon aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled
                className="h-8 rounded-full px-2.5 text-muted-foreground"
              >
                <GraduationCapIcon className="text-learn" aria-hidden />
                {copy.explainSimply}
              </Button>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled
                aria-label={copy.voice}
                className="size-8 rounded-full text-muted-foreground"
              >
                <MicIcon aria-hidden />
              </Button>
              <Button
                type="button"
                size="icon"
                disabled
                aria-label={copy.send}
                className="size-8 rounded-full"
              >
                <ArrowUpIcon aria-hidden />
              </Button>
            </div>
          </div>
        </div>

        <p className="mt-2 text-center text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{copy.soon}</span>
          {" · "}
          {copy.soonNote}
        </p>

        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {copy.starters.map((question, index) => {
            const Icon = starterIcons[index] ?? ActivityIcon
            return (
              <li key={question}>
                <button
                  type="button"
                  disabled
                  className="flex h-full w-full items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-left text-sm text-muted-foreground disabled:cursor-not-allowed"
                >
                  <Icon
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  {question}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
