import {
  BanknoteIcon,
  BitcoinIcon,
  Building2Icon,
  ChartPieIcon,
  LandmarkIcon,
  LayersIcon,
  type LucideIcon,
  ShapesIcon,
} from "lucide-react"

import { IconCardHeader } from "@/components/product/icon-card-header"
import { InfoTip } from "@/components/product/info-tip"
import { Card, CardContent } from "@/components/ui/card"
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

/** One shade of the brand per group; cash is neutral, since it isn't invested. */
const LOOK: Record<AllocationCategory, { icon: LucideIcon; swatch: string }> = {
  stocks: { icon: Building2Icon, swatch: "bg-brand-700" },
  funds: { icon: LayersIcon, swatch: "bg-brand-400" },
  bonds: { icon: LandmarkIcon, swatch: "bg-brand-900" },
  crypto: { icon: BitcoinIcon, swatch: "bg-brand-200" },
  other: { icon: ShapesIcon, swatch: "bg-brand-300" },
  cash: { icon: BanknoteIcon, swatch: "bg-foreground/20" },
}

/**
 * "Where your money is": one bar and a short list, a few friendly groups
 * with a plain-English (i) for each. Hidden when there's nothing to split.
 */
export function AllocationCard({ portfolio }: { portfolio: Portfolio }) {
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
    <section aria-labelledby="allocation-title">
      <Card>
        <IconCardHeader
          icon={ChartPieIcon}
          title={copy.title}
          titleId="allocation-title"
          description={copy.description}
        />
        <CardContent className="grid gap-4">
          <div
            role="img"
            aria-label={barLabel}
            className="flex h-3 gap-0.5 overflow-hidden rounded-full"
          >
            {pieces.map((slice) => (
              <span
                key={slice.category}
                className={cn("h-full min-w-1", LOOK[slice.category].swatch)}
                style={{ flex: `${slice.share} 1 0%` }}
              />
            ))}
          </div>

          <ul className="divide-y">
            {slices.map((slice) => {
              const { icon: Icon, swatch } = LOOK[slice.category]
              const { label, tip } = copy.categories[slice.category]
              return (
                <li
                  key={slice.category}
                  className="flex items-center gap-3 py-3 text-base first:pt-1 last:pb-0"
                >
                  <span
                    aria-hidden
                    className={cn("size-2.5 shrink-0 rounded-[3px]", swatch)}
                  />
                  <Icon
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="flex min-w-0 flex-1 items-center gap-1">
                    <span className="truncate">{label}</span>
                    <InfoTip label={copy.tipLabel(label)}>{tip}</InfoTip>
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatMoneyRounded(slice.cents, TOTAL_CURRENCY)}
                  </span>
                  <span className="w-11 shrink-0 text-right text-muted-foreground tabular-nums">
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
