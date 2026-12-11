import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

import { rebalanceContent } from "../content"
import { formatShare } from "../format"
import type { RiskSource } from "../types"

const copy = rebalanceContent.sources

/** Validated pair (dataviz validator): labels on every bar carry the values. */
const fills = { money: "bg-brand-400", risk: "bg-brand" } as const

/**
 * The signature view: for each holding, its share of the invested money
 * next to its share of the risk, as paired horizontal bars on one scale.
 * A holding whose risk bar is far longer than its money bar is where the
 * swings come from. Every bar carries its value as text, so color is never
 * the only cue; each row reads as one sentence for screen readers.
 */
export function RiskSources({
  sources,
  limit,
  compact = false,
}: {
  sources: readonly RiskSource[]
  /** Show only the first N (biggest risk first). */
  limit?: number
  compact?: boolean
}) {
  const shown = limit ? sources.slice(0, limit) : sources
  const scale = Math.max(...shown.flatMap((s) => [s.money, s.risk]), 0.01)

  return (
    <div className="grid gap-3">
      <Legend />
      <ul className="grid gap-3">
        {shown.map((source, index) => {
          const money = formatShare(source.money)
          const risk = formatShare(source.risk)
          return (
            <li
              key={source.ticker}
              className={cn(
                "grid items-center gap-x-3",
                compact ? "grid-cols-[3.5rem_1fr]" : "grid-cols-[4.5rem_1fr]",
              )}
            >
              <span className="sr-only">
                {copy.row(source.ticker, money, risk)}
              </span>
              <span aria-hidden className="font-mono text-sm font-medium">
                {source.ticker}
              </span>
              <div aria-hidden className="grid gap-1">
                <Bar
                  share={source.money / scale}
                  fill={fills.money}
                  label={money}
                  index={index}
                />
                <Bar
                  share={source.risk / scale}
                  fill={fills.risk}
                  label={risk}
                  index={index}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Bar({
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

function Legend() {
  return (
    <p
      aria-hidden
      className="flex gap-4 font-mono text-eyebrow text-muted-foreground uppercase"
    >
      <span className="flex items-center gap-1.5">
        <span className={cn("size-2.5 rounded-[2px]", fills.money)} />
        {copy.money}
      </span>
      <span className="flex items-center gap-1.5">
        <span className={cn("size-2.5 rounded-[2px]", fills.risk)} />
        {copy.risk}
      </span>
    </p>
  )
}
