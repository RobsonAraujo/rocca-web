import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

export type BarSegment = {
  key: string
  /** Part of the whole, from 0 to 1. */
  share: number
  /** The segment's fill, e.g. "bg-brand". */
  className: string
}

/**
 * A segmented bar, like a phone's storage meter: one rounded segment per
 * part of a whole, with gaps between them. Segments grow in from the left,
 * one after another. A legend next to it names the parts.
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
      className={cn("flex h-3 gap-1", className)}
    >
      {segments.map((segment, index) => (
        <span
          key={segment.key}
          className={cn(
            "h-full min-w-1.5 animate-grow-x rounded-full",
            segment.className,
          )}
          style={
            { flex: `${segment.share} 1 0%`, "--i": index } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

const GHOST_SHARES = [0.44, 0.26, 0.18, 0.12] as const

/**
 * Empty segments in the shape of a portfolio, for empty and loading states:
 * what will fill in once there's data. Decoration, hidden from AT.
 */
export function GhostBar({
  inverse = false,
  className,
}: {
  /** On Night: the segments are drawn in its foreground color. */
  inverse?: boolean
  className?: string
}) {
  const fills = inverse
    ? [
        "bg-night-foreground/25",
        "bg-night-foreground/15",
        "bg-night-foreground/10",
        "bg-night-foreground/5",
      ]
    : [
        "bg-foreground/12",
        "bg-foreground/8",
        "bg-foreground/5",
        "bg-foreground/3",
      ]
  return (
    <SegmentedBar
      className={className}
      segments={GHOST_SHARES.map((share, index) => ({
        key: String(index),
        share,
        className: fills[index] ?? "",
      }))}
    />
  )
}
