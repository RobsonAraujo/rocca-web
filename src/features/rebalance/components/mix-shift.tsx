import { eyebrowClass } from "@/components/product/section-heading"
import {
  type BarSegment,
  SegmentedBar,
} from "@/components/product/segmented-bar"
import { cn } from "@/lib/utils"

import { rebalanceContent } from "../content"
import { formatShare } from "../format"
import { CASH_LABEL } from "../proposal"
import type { MixRow } from "../types"

const copy = rebalanceContent.mix

/**
 * One sequential hue, darkest for the biggest holding after the trades, so
 * a holding keeps its shade in both bars (color follows the holding, not
 * its rank in each bar). Cash is hatched, as on the dashboard.
 */
const SHADES = [
  "bg-brand-900 text-white",
  "bg-brand-700 text-white",
  "bg-brand-500 text-white",
  "bg-brand-300 text-foreground",
  "bg-brand-200 text-foreground",
] as const
const OTHER = "bg-brand-100 text-foreground"
const CASH = "hatch text-foreground"

/**
 * The mix before and after the trades as two stacked bars on the same
 * order, with a legend of the holdings. Small holdings past the fifth share
 * one lighter shade; the legend still names them.
 */
export function MixShift({
  mix,
  compact = false,
}: {
  mix: readonly MixRow[]
  compact?: boolean
}) {
  const fillOf = (label: string, index: number) =>
    label === CASH_LABEL ? CASH : (SHADES[index] ?? OTHER)
  const rows = mix.map((row, index) => ({
    ...row,
    fill: fillOf(row.label, index),
  }))

  const bar = (when: "before" | "after", heading: string) => {
    const segments: BarSegment[] = rows
      .filter((row) => row[when] > 0)
      .map((row) => ({
        key: row.label,
        share: row[when],
        className: row.fill,
        label: compact ? undefined : row.label,
      }))
    const parts = rows
      .filter((row) => row[when] > 0)
      .map((row) => `${row.label} ${formatShare(row[when])}`)
      .join(", ")
    return (
      <div className="grid gap-1.5">
        <p className={eyebrowClass}>{heading}</p>
        <SegmentedBar
          segments={segments}
          label={copy.label(heading, parts)}
          className={compact ? "h-3" : "h-12 rounded-md"}
        />
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      {bar("before", copy.before)}
      {bar("after", copy.after)}
      <ul
        aria-hidden
        className={cn(
          "grid gap-x-6 gap-y-1.5 text-sm",
          compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3",
        )}
      >
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span className={cn("size-2.5 shrink-0 rounded-[2px]", row.fill)} />
            <span className="font-mono">{row.label}</span>
            <span className="ml-auto font-mono text-eyebrow text-muted-foreground tabular-nums">
              {formatShare(row.before)} → {formatShare(row.after)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
