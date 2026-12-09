import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

export type StrataSegment = {
  key: string
  /** Part of the whole, from 0 to 1. */
  share: number
  /** Fill (and text color for the label), e.g. "bg-brand-700 text-white". */
  className: string
  /** Shown inside the segment when it's wide enough to hold it. */
  label?: string
}

/** Below this share a segment is too narrow to hold its label. */
const LABEL_MIN_SHARE = 0.14

/**
 * A stacked bar: the identity's main graphic (one layer per part of a
 * whole). Segments grow in from the left, one after another.
 *
 * With `label` it's an image with that description, so screen readers get
 * the whole split in one sentence. Without it, it's decoration (skeletons,
 * empty states) and hidden from assistive tech.
 */
export function StrataBar({
  segments,
  label,
  className,
}: {
  segments: readonly StrataSegment[]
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
            <span className="truncate px-2 pb-1.5 font-mono text-eyebrow uppercase">
              {segment.label}
            </span>
          )}
        </span>
      ))}
    </div>
  )
}

/**
 * Empty layers in the shape of a portfolio, for empty and loading states:
 * what will fill in once there's data. Decoration, hidden from AT.
 */
export function GhostStrata({
  inverse = false,
  className,
}: {
  /** On Forest: the layers are drawn in its foreground color. */
  inverse?: boolean
  className?: string
}) {
  const ink = inverse ? "bg-forest-foreground" : "bg-foreground"
  return (
    <StrataBar
      className={cn("h-20 sm:h-24", className)}
      segments={[
        { key: "a", share: 0.44, className: cn(ink, "opacity-[0.12]") },
        { key: "b", share: 0.26, className: cn(ink, "opacity-[0.08]") },
        { key: "c", share: 0.18, className: cn(ink, "opacity-[0.05]") },
        {
          key: "d",
          share: 0.12,
          className: inverse
            ? "hatch text-forest-foreground/60"
            : "hatch text-foreground/50",
        },
      ]}
    />
  )
}
