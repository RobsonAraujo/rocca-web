import { ArrowUpIcon } from "lucide-react"

import { LogoMark } from "@/components/layout/logo"
import { toneClasses } from "@/components/product/tone"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"

const copy = dashboardContent.guide

/**
 * Where the agent will talk to the user. ChatGPT-style empty state at the
 * top of the dashboard: a question, a large composer, and starters. A bottom
 * rule separates this chat zone from the portfolio below. Nothing is wired
 * yet — the field and chips are disabled — and it invents no advice.
 */
export function RoccaGuide() {
  return (
    <section
      aria-label={copy.title}
      className="border-b border-border pb-10 sm:pb-12"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        <span className="grid size-12 place-items-center rounded-full bg-brand">
          <LogoMark className="size-7 text-brand-foreground" />
        </span>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <p className="text-eyebrow text-muted-foreground uppercase">
            {copy.title}
          </p>
          <Badge
            aria-label={copy.modeLabel}
            className={cn("h-6 gap-2 px-2.5 text-xs", toneClasses.control.tile)}
          >
            <span
              aria-hidden
              className="size-2 rounded-full bg-control ring-4 ring-control/15"
            />
            {copy.mode}
          </Badge>
        </div>

        <h2 className="mt-4 text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {copy.greeting}
        </h2>
        <p className="mt-2 max-w-xl text-center text-sm text-pretty text-muted-foreground">
          {copy.body}
        </p>

        <div
          aria-disabled="true"
          className="mt-8 w-full rounded-3xl border border-border bg-card p-2 shadow-soft"
        >
          <label htmlFor="rocca-guide-input" className="sr-only">
            {copy.inputLabel}
          </label>
          <textarea
            id="rocca-guide-input"
            rows={1}
            disabled
            placeholder={copy.placeholder}
            className="field-sizing-content max-h-40 min-h-14 w-full resize-none bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
          <div className="flex items-center justify-between gap-2 px-1.5 pb-1">
            <span className="px-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{copy.soon}</span>
              {" · "}
              {copy.soonNote}
            </span>
            <Button
              type="button"
              size="icon"
              disabled
              aria-label={copy.send}
              className="size-9 shrink-0 rounded-full"
            >
              <ArrowUpIcon aria-hidden className="size-4" />
            </Button>
          </div>
        </div>

        <ul className="mt-4 grid w-full gap-2 sm:grid-cols-2">
          {copy.starters.map((question) => (
            <li key={question}>
              <button
                type="button"
                disabled
                className="h-full w-full rounded-2xl border border-border bg-card px-4 py-3 text-left text-sm text-muted-foreground disabled:cursor-not-allowed"
              >
                {question}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
