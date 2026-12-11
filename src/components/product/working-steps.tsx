"use client"

import { CheckIcon, LoaderCircleIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type WorkingStep = {
  label: string
  /** Seconds after the start when this step shows as the current one. */
  at: number
}

export type WorkingNotice = {
  /** Seconds after the start when it shows. The latest one due wins. */
  after: number
  text: string
}

/** The step in progress and the notice due, `elapsed` seconds in. */
export function progressAt(
  elapsed: number,
  steps: readonly WorkingStep[],
  notices: readonly WorkingNotice[] = [],
): { active: number; notice: string | null } {
  let active = 0
  steps.forEach((step, index) => {
    if (step.at <= elapsed) active = index
  })
  let notice: string | null = null
  for (const item of notices) {
    if (item.after <= elapsed) notice = item.text
  }
  return { active, notice }
}

const surfaces = {
  light: {
    text: "text-foreground",
    muted: "text-muted-foreground",
    done: "text-brand",
    notice: "border-border bg-card",
  },
  forest: {
    text: "text-forest-foreground",
    muted: "text-forest-muted",
    done: "text-lichen",
    notice: "border-forest-foreground/15 bg-forest-foreground/5",
  },
} as const

/**
 * Honest progress for a slow request: the steps the server goes through,
 * a seconds counter, and plain notices as the wait grows (a free AI tier
 * can take a minute). Steps move on a schedule, not on real signals, so
 * the last one stays current until the answer arrives. Step changes and
 * notices are announced politely; the counter isn't, to avoid chatter.
 */
export function WorkingSteps({
  steps,
  notices = [],
  startedAt,
  onStop,
  stopLabel = "Stop waiting",
  stopAfter = 10,
  stopNote,
  surface = "light",
  className,
}: {
  steps: readonly WorkingStep[]
  notices?: readonly WorkingNotice[]
  /** `Date.now()` when the request started. */
  startedAt: number
  /** Shown after `stopAfter` seconds: lets the user give up on the wait. */
  onStop?: () => void
  stopLabel?: string
  stopAfter?: number
  /** Says what stopping does (e.g. that the server may still finish). */
  stopNote?: string
  surface?: keyof typeof surfaces
  className?: string
}) {
  const elapsed = useElapsedSeconds(startedAt)
  const { active, notice } = progressAt(elapsed, steps, notices)
  const tone = surfaces[surface]

  return (
    <div className={cn("grid gap-3", className)}>
      <ol className="grid gap-1.5 text-sm" aria-live="polite">
        {steps.map((step, index) => {
          if (index > active) return null
          const done = index < active
          return (
            <li
              key={step.label}
              className={cn(
                "flex items-center gap-2",
                done ? tone.muted : tone.text,
              )}
            >
              {done ? (
                <CheckIcon aria-hidden className={cn("size-4", tone.done)} />
              ) : (
                <LoaderCircleIcon
                  aria-hidden
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
              )}
              <span>{step.label}</span>
              {!done && (
                <span
                  aria-hidden
                  className={cn("ml-auto font-mono text-eyebrow", tone.muted)}
                >
                  {elapsed} s
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <div aria-live="polite">
        {notice && (
          <p
            className={cn(
              "rounded-lg border px-3 py-2 text-sm leading-relaxed text-pretty",
              tone.notice,
              tone.text,
            )}
          >
            {notice}
          </p>
        )}
      </div>

      {onStop && elapsed >= stopAfter && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onStop}
            className={cn(
              surface === "forest" &&
                "border-forest-foreground/25 bg-transparent text-forest-foreground hover:bg-forest-foreground/10 hover:text-forest-foreground",
            )}
          >
            {stopLabel}
          </Button>
          {stopNote && <p className={cn("text-xs", tone.muted)}>{stopNote}</p>}
        </div>
      )}
    </div>
  )
}

/** Whole seconds since `startedAt`, ticking once a second. */
function useElapsedSeconds(startedAt: number): number {
  const [now, setNow] = useState(startedAt)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [startedAt])
  return Math.max(0, Math.floor((now - startedAt) / 1000))
}
