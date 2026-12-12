import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

/**
 * Validated pair (dataviz validator): labels on every bar carry the values.
 * Money stays on brand; risk uses attention so the two series read apart
 * (both green was hard to scan).
 */
export const BAR_FILLS = {
  money: "bg-brand-400",
  risk: "bg-attention",
} as const

/**
 * One thin horizontal bar with its value as text at the end, so color is
 * never the only cue. `share` is the length on the chart's own scale (0 to
 * 1); bars grow in one after another (`index`). Decoration: the chart
 * around it says the values in words for screen readers.
 */
export function ShareBar({
  share,
  fill,
  label,
  index,
}: {
  share: number
  fill: string
  label: string
  index: number
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn("h-2 min-w-0.5 animate-grow-x rounded-r-sm", fill)}
        style={
          {
            width: `${Math.max(share * 85, 0.5)}%`,
            "--i": index,
          } as CSSProperties
        }
      />
      <span className="font-mono text-eyebrow text-foreground tabular-nums">
        {label}
      </span>
    </div>
  )
}
