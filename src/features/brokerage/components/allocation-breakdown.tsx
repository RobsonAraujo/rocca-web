import type { CSSProperties } from "react"

import { InfoTip } from "@/components/product/info-tip"
import { SectionHeading } from "@/components/product/section-heading"
import { SegmentedBar } from "@/components/product/segmented-bar"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { formatMoneyRounded } from "@/lib/money"
import { cn } from "@/lib/utils"

import {
  type AllocationCategory,
  allocationByCategory,
  formatShare,
} from "../allocation"
import { brokerageContent } from "../content"
import { TOTAL_CURRENCY } from "../portfolio-summary"
import type { Portfolio } from "../types"

const copy = brokerageContent.portfolio.allocation

/**
 * One fill per group: shades of the brand for what's invested, ink for
 * crypto, a neutral for cash, since it isn't invested. `focus` keeps a
 * segment lit while its legend row is hovered and the others fade (full
 * class names, so Tailwind sees them).
 */
const LOOK: Record<AllocationCategory, { fill: string; focus: string }> = {
  stocks: {
    fill: "bg-brand-600",
    focus: "group-has-[[data-category=stocks]:hover]/allocation:opacity-100",
  },
  funds: {
    fill: "bg-brand-400",
    focus: "group-has-[[data-category=funds]:hover]/allocation:opacity-100",
  },
  bonds: {
    fill: "bg-brand-800",
    focus: "group-has-[[data-category=bonds]:hover]/allocation:opacity-100",
  },
  crypto: {
    fill: "bg-foreground",
    focus: "group-has-[[data-category=crypto]:hover]/allocation:opacity-100",
  },
  other: {
    fill: "bg-brand-200",
    focus: "group-has-[[data-category=other]:hover]/allocation:opacity-100",
  },
  cash: {
    fill: "bg-foreground/15",
    focus: "group-has-[[data-category=cash]:hover]/allocation:opacity-100",
  },
}

/**
 * "Where your money is": a card with the portfolio as a segmented bar, one
 * segment per type of investment, and a legend with a plain-English (i) for
 * each. Hidden when there's nothing to split.
 */
export function AllocationBreakdown({
  portfolio,
  style,
}: {
  portfolio: Portfolio
  /** Entrance order (`--i`, see `animate-rise`). */
  style?: CSSProperties
}) {
  const { slices, missingAccounts } = allocationByCategory(portfolio)
  if (slices.length === 0) return null

  const pieces = slices.filter((slice) => slice.share !== null)
  const barLabel = `${copy.barLabel}: ${pieces
    .map(
      (slice) =>
        `${copy.categories[slice.category].label} ${formatShare(slice.share ?? 0)}`,
    )
    .join(", ")}`

  return (
    <section
      aria-labelledby="allocation-title"
      className="group/allocation animate-rise"
      style={style}
    >
      <Card>
        <CardHeader>
          <SectionHeading
            size="sm"
            eyebrow={copy.eyebrow}
            title={copy.title}
            id="allocation-title"
          />
        </CardHeader>
        <CardContent className="grid gap-5">
          <SegmentedBar
            label={barLabel}
            className="h-4"
            segments={pieces.map((slice) => ({
              key: slice.category,
              share: slice.share ?? 0,
              className: cn(
                LOOK[slice.category].fill,
                "transition-opacity duration-300 ease-out-quint group-has-[li:hover]/allocation:opacity-25",
                LOOK[slice.category].focus,
              ),
            }))}
          />

          <ul className="-mx-2 grid">
            {slices.map((slice) => {
              const { label, tip } = copy.categories[slice.category]
              return (
                <li
                  key={slice.category}
                  data-category={slice.category}
                  className="flex min-h-12 items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      LOOK[slice.category].fill,
                    )}
                  />
                  <span className="flex min-w-0 flex-1 items-center gap-1">
                    <span className="truncate font-medium">{label}</span>
                    <InfoTip label={copy.tipLabel(label)}>{tip}</InfoTip>
                  </span>
                  <span className="tabular-nums">
                    {formatMoneyRounded(slice.cents, TOTAL_CURRENCY)}
                  </span>
                  <span className="w-14 shrink-0 rounded-full bg-muted py-0.5 text-center text-xs font-medium text-muted-foreground tabular-nums">
                    {slice.share === null ? "—" : formatShare(slice.share)}
                  </span>
                </li>
              )
            })}
          </ul>

          {missingAccounts > 0 && (
            <p className="text-sm text-muted-foreground">
              {copy.missing(missingAccounts)}
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
