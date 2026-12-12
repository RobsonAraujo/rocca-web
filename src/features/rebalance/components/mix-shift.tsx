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
 * order, then a table of holdings with clear Now / After columns (not a
 * dense "0% → 28%" string). Small holdings past the fifth share one
 * lighter shade; the table still names them.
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
      <table className="w-full text-sm">
        <caption className="sr-only">{copy.heading}</caption>
        <thead>
          <tr className="border-b font-mono text-eyebrow text-muted-foreground uppercase">
            <th scope="col" className="py-2 pr-3 text-left font-normal">
              {copy.holding}
            </th>
            <th
              scope="col"
              className="w-16 py-2 pl-2 text-right font-normal tabular-nums sm:w-20"
            >
              {copy.before}
            </th>
            <th
              scope="col"
              className="w-16 py-2 pl-2 text-right font-normal tabular-nums sm:w-20"
            >
              {copy.afterShort}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const before = formatShare(row.before)
            const after = formatShare(row.after)
            const changed = before !== after
            return (
              <tr
                key={row.label}
                className={cn(
                  "border-b border-border/70 last:border-0",
                  !changed && "text-muted-foreground",
                )}
              >
                <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden
                      className={cn(
                        "size-2.5 shrink-0 rounded-[2px]",
                        row.fill,
                      )}
                    />
                    <span className="font-mono">{row.label}</span>
                  </span>
                  <span className="sr-only">
                    {copy.row(row.label, before, after)}
                  </span>
                </th>
                <td
                  aria-hidden
                  className="py-2.5 pl-2 text-right font-mono text-muted-foreground tabular-nums"
                >
                  {before}
                </td>
                <td
                  aria-hidden
                  className={cn(
                    "py-2.5 pl-2 text-right font-mono tabular-nums",
                    changed && "font-semibold text-foreground",
                  )}
                >
                  {after}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
