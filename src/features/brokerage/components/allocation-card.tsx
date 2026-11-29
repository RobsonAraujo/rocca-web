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

import {
  type AllocationCategory,
  allocationByCategory,
  formatShare,
} from "../allocation"
import { brokerageContent } from "../content"
import { TOTAL_CURRENCY } from "../portfolio-summary"
import type { Portfolio } from "../types"

import { ShareMeter } from "./share-meter"

const copy = brokerageContent.portfolio.allocation

const ICONS: Record<AllocationCategory, LucideIcon> = {
  stocks: Building2Icon,
  funds: LayersIcon,
  bonds: LandmarkIcon,
  crypto: BitcoinIcon,
  other: ShapesIcon,
  cash: BanknoteIcon,
}

/**
 * "Where your money is": one row per type, largest first, each with its
 * amount, its share and a bar on a common scale, plus a plain-English (i).
 * One color, not one per type: the names already say which is which.
 * Hidden when there's nothing to split.
 */
export function AllocationCard({ portfolio }: { portfolio: Portfolio }) {
  const { slices, missingAccounts } = allocationByCategory(portfolio)
  if (slices.length === 0) return null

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
          <ul aria-label={copy.barLabel} className="grid gap-4">
            {slices.map((slice) => {
              const Icon = ICONS[slice.category]
              const { label, tip } = copy.categories[slice.category]
              return (
                <li key={slice.category} className="grid gap-2">
                  <span className="flex items-center gap-2 text-sm">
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
                    <span className="w-10 shrink-0 text-right text-muted-foreground tabular-nums">
                      {slice.share === null ? "—" : formatShare(slice.share)}
                    </span>
                  </span>
                  <ShareMeter
                    share={slice.share}
                    neutral={slice.category === "cash"}
                  />
                </li>
              )
            })}
          </ul>

          {missingAccounts > 0 && (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {copy.missing(missingAccounts)}
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
