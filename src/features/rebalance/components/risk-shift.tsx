import { ArrowRightIcon } from "lucide-react"

import { InfoTip } from "@/components/product/info-tip"
import { eyebrowClass } from "@/components/product/section-heading"
import { cn } from "@/lib/utils"

import { rebalanceContent } from "../content"
import { formatShare, formatSpread } from "../format"
import type { RiskSnapshot } from "../types"

const copy = rebalanceContent.risk

const metrics = [
  { key: "yearlySwing", format: formatShare },
  { key: "spread", format: formatSpread },
  { key: "cash", format: formatShare },
] as const

/**
 * Before → after for the three numbers that describe the risk, as ruled
 * columns like the dashboard's highlights. Each label explains itself in
 * plain words. `compact` drops the explanations (for chat answers).
 */
export function RiskShift({
  before,
  after,
  compact = false,
}: {
  before: RiskSnapshot
  after: RiskSnapshot
  compact?: boolean
}) {
  return (
    <dl
      className={cn(
        "grid divide-border",
        compact
          ? "grid-cols-3 divide-x"
          : "divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0",
      )}
    >
      {metrics.map(({ key, format }) => {
        const metric = copy.metrics[key]
        const from = format(before[key])
        const to = format(after[key])
        return (
          <div
            key={key}
            className={cn(
              "grid content-start gap-1.5",
              compact
                ? "px-3 py-2 first:pl-0"
                : "py-3 sm:px-5 sm:py-0 sm:first:pl-0",
            )}
          >
            <dt className={cn(eyebrowClass, "flex items-center gap-1")}>
              {metric.label}
              {!compact && (
                <InfoTip label={`What's ${metric.label.toLowerCase()}?`}>
                  {metric.explain}
                </InfoTip>
              )}
            </dt>
            <dd className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <span className="sr-only">
                {copy.before} {from}, {copy.after} {to}
              </span>
              <span aria-hidden className="text-muted-foreground">
                {from}
              </span>
              <ArrowRightIcon
                aria-hidden
                className="size-3.5 self-center text-muted-foreground"
              />
              <span
                aria-hidden
                className={cn(
                  "font-semibold tracking-tight",
                  compact ? "text-base" : "text-2xl",
                )}
              >
                {to}
              </span>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
