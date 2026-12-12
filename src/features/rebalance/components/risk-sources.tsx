import { cn } from "@/lib/utils"

import { rebalanceContent } from "../content"
import { formatShare } from "../format"
import type { RiskSource } from "../types"

import { BAR_FILLS, ShareBar } from "./share-bar"

const copy = rebalanceContent.sources

const fills = { money: BAR_FILLS.money, risk: BAR_FILLS.risk } as const

/**
 * The signature view: for each holding, its share of the invested money
 * next to its share of the risk, as paired horizontal bars on one scale.
 * Money is brand; risk is attention, so a long risk bar stands out. A
 * holding whose risk bar is far longer than its money bar is where the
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
                <ShareBar
                  share={source.money / scale}
                  fill={fills.money}
                  label={money}
                  index={index}
                />
                <ShareBar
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
