import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * The round number in front of a step ("1", "2"…), or a check once it's
 * done. Decoration: the list's order and the step's text carry the meaning.
 */
export function StepMarker({
  index,
  done = false,
  className,
}: {
  /** Zero-based position in the list. */
  index: number
  done?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums",
        done ? "bg-brand text-brand-foreground" : "bg-brand-50 text-brand",
        className,
      )}
    >
      {done ? <CheckIcon className="size-4" /> : index + 1}
    </span>
  )
}
