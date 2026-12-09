import type { CSSProperties } from "react"

import { InfoTip } from "@/components/product/info-tip"
import { SectionHeading } from "@/components/product/section-heading"
import { WaffleChart } from "@/components/product/waffle-chart"
import { formatMoney, formatMoneyRounded } from "@/lib/money"
import { cn } from "@/lib/utils"

import {
  type AllocationCategory,
  allocationByCategory,
  formatShare,
} from "../allocation"
import { brokerageContent } from "../content"
import { TOTAL_CURRENCY, type TotalScope } from "../portfolio-summary"
import type { Portfolio } from "../types"

const copy = brokerageContent.portfolio.allocation

/**
 * One color per group, for its squares and legend swatch, darker for the
 * steadier holdings: shades of the brand, Lichen for crypto, and cash
 * hatched and outlined, since it isn't invested.
 * `focus` keeps a group's squares lit while its legend row is hovered and
 * the others fade (full class names, so Tailwind sees them).
 */
const LOOK: Record<AllocationCategory, { fill: string; focus: string }> = {
  stocks: {
    fill: "bg-brand-800",
    focus: "group-has-[[data-category=stocks]:hover]/allocation:opacity-100",
  },
  funds: {
    fill: "bg-brand-500",
    focus: "group-has-[[data-category=funds]:hover]/allocation:opacity-100",
  },
  bonds: {
    fill: "bg-brand-950",
    focus: "group-has-[[data-category=bonds]:hover]/allocation:opacity-100",
  },
  crypto: {
    fill: "bg-lichen",
    focus: "group-has-[[data-category=crypto]:hover]/allocation:opacity-100",
  },
  other: {
    fill: "bg-brand-300",
    focus: "group-has-[[data-category=other]:hover]/allocation:opacity-100",
  },
  cash: {
    fill: "hatch bg-muted text-foreground ring-1 ring-foreground/20 ring-inset",
    focus: "group-has-[[data-category=cash]:hover]/allocation:opacity-100",
  },
}

/**
 * "Where your money is": the portfolio as 100 squares, each 1% of the
 * money, colored by type of investment, with what one square is worth in
 * dollars, then a ruled legend with a plain-English (i) for each type.
 * Hidden when there's nothing to split.
 */
export function AllocationBreakdown({
  portfolio,
  scope,
  style,
}: {
  portfolio: Portfolio
  scope: TotalScope
  /** Entrance order (`--i`, see `animate-rise`). */
  style?: CSSProperties
}) {
  const { slices, missingAccounts } = allocationByCategory(portfolio, scope)
  if (slices.length === 0) return null

  const pieces = slices.filter((slice) => slice.share !== null)
  const whole = pieces.reduce((sum, slice) => sum + slice.cents, 0)
  const perSquare = Math.round(whole / 100)
  const barLabel = `${copy.barLabel}: ${pieces
    .map(
      (slice) =>
        `${copy.categories[slice.category].label} ${formatShare(slice.share ?? 0)}`,
    )
    .join(", ")}`

  return (
    <section
      aria-labelledby="allocation-title"
      className="group/allocation grid animate-rise gap-6"
      style={style}
    >
      <SectionHeading
        eyebrow={brokerageContent.portfolio.eyebrowIn(copy.eyebrow, scope)}
        title={copy.title}
        id="allocation-title"
      />
      <figure className="grid gap-3">
        <WaffleChart
          label={barLabel}
          parts={pieces.map((slice) => ({
            key: slice.category,
            share: slice.share ?? 0,
            className: cn(
              LOOK[slice.category].fill,
              "transition-opacity duration-300 ease-out-quint group-has-[li:hover]/allocation:opacity-30",
              LOOK[slice.category].focus,
            ),
          }))}
        />
        <figcaption className="font-mono text-xs text-muted-foreground">
          {copy.unit(
            perSquare >= 100
              ? formatMoneyRounded(perSquare, TOTAL_CURRENCY)
              : formatMoney(perSquare, TOTAL_CURRENCY),
          )}
        </figcaption>
      </figure>

      <ul className="border-b">
        {slices.map((slice) => {
          const { label, tip } = copy.categories[slice.category]
          return (
            <li
              key={slice.category}
              data-category={slice.category}
              className="flex min-h-12 items-center gap-3 border-t py-2.5 text-base"
            >
              <span
                aria-hidden
                className={cn(
                  "size-3 shrink-0 rounded-[3px]",
                  LOOK[slice.category].fill,
                )}
              />
              <span className="flex min-w-0 flex-1 items-center gap-1">
                <span className="truncate">{label}</span>
                <InfoTip label={copy.tipLabel(label)}>{tip}</InfoTip>
              </span>
              <span className="tabular-nums">
                {formatMoneyRounded(slice.cents, TOTAL_CURRENCY)}
              </span>
              <span className="w-12 shrink-0 text-right font-mono text-sm text-muted-foreground tabular-nums">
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
    </section>
  )
}
