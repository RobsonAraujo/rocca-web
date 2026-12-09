import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

export type BarSegment = {
  key: string
  /** Part of the whole, from 0 to 1. */
  share: number
  /** Fill (and the label's color), e.g. "bg-brand-800 text-white". */
  className: string
  /** Shown inside the segment when the bar is tall and the segment wide. */
  label?: string
}

/** Below this share a segment is too narrow to hold its label. */
const LABEL_MIN_SHARE = 0.14

/**
 * A stacked bar, one block per part of a whole, side by side with a hairline
 * gap. Tall, it's a chart with each part's label inside its block; thin, a
 * meter. Segments grow in from the left, one after another.
 *
 * With `label` it's an image with that description, so screen readers get
 * the whole split in one sentence. Without it, it's decoration (skeletons,
 * empty states) and hidden from assistive tech.
 */
export function SegmentedBar({
  segments,
  label,
  className,
}: {
  segments: readonly BarSegment[]
  label?: string
  className?: string
}) {
  return (
    <div
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      className={cn("flex h-3 gap-0.5 overflow-hidden rounded-sm", className)}
    >
      {segments.map((segment, index) => (
        <span
          key={segment.key}
          className={cn(
            "flex h-full min-w-1 animate-grow-x items-end overflow-hidden",
            segment.className,
          )}
          style={
            { flex: `${segment.share} 1 0%`, "--i": index } as CSSProperties
          }
        >
          {segment.label && segment.share >= LABEL_MIN_SHARE && (
            <span className="truncate px-2 pb-1.5 font-mono text-eyebrow">
              {segment.label}
            </span>
          )}
        </span>
      ))}
    </div>
  )
}

const GHOST_SHARES = [0.44, 0.26, 0.18] as const

/**
 * Empty blocks in the shape of a portfolio, the last one hatched like cash,
 * for empty and loading states: what will fill in once there's data.
 * Decoration, hidden from AT.
 */
export function GhostBar({
  inverse = false,
  className,
}: {
  /** On a dark surface: the blocks are drawn in its foreground color. */
  inverse?: boolean
  className?: string
}) {
  const fills = inverse
    ? [
        "bg-night-foreground/25",
        "bg-night-foreground/15",
        "bg-night-foreground/10",
      ]
    : ["bg-foreground/12", "bg-foreground/8", "bg-foreground/5"]
  return (
    <SegmentedBar
      className={className}
      segments={[
        ...GHOST_SHARES.map((share, index) => ({
          key: String(index),
          share,
          className: fills[index] ?? "",
        })),
        {
          key: "cash",
          share: 0.12,
          className: inverse
            ? "hatch text-night-foreground/60"
            : "hatch text-foreground/50",
        },
      ]}
    />
  )
}
