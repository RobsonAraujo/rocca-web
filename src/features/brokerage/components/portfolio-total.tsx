import { InfoTip } from "@/components/product/info-tip"
import { Money } from "@/components/product/money"
import { Card } from "@/components/ui/card"

import { brokerageContent } from "../content"
import {
  holdingsCount,
  oldestHoldingsUpdate,
  TOTAL_CURRENCY,
  totalValue,
} from "../portfolio-summary"
import type { Portfolio } from "../types"

import { LocalTime } from "./local-time"

const copy = brokerageContent.portfolio

/**
 * The answer to "how's my money?": the total, as the largest thing on
 * screen, what it counts, how fresh it is, and a few plain counts under it.
 */
export function PortfolioTotal({ portfolio }: { portfolio: Portfolio }) {
  const total = totalValue(portfolio)
  const updatedAt = oldestHoldingsUpdate(portfolio)
  const stats = [
    { label: copy.stats.brokerages, value: portfolio.connections.length },
    { label: copy.stats.accounts, value: portfolio.accounts.length },
    { label: copy.stats.holdings, value: holdingsCount(portfolio) },
  ]

  return (
    <Card className="gap-0 py-0">
      <div className="p-(--card-spacing)">
        <p className="text-eyebrow text-muted-foreground uppercase">
          {copy.totalLabel}
        </p>
        <p className="mt-3 text-display">
          {/* A lone headline figure reads better in proportional digits. */}
          <Money
            cents={total.cents}
            currency={TOTAL_CURRENCY}
            className="proportional-nums"
          />
        </p>
        <div className="mt-4 grid gap-1 text-sm text-muted-foreground">
          <p className="flex flex-wrap items-center gap-x-1.5">
            <span>
              {copy.totalCounted(total.counted)}
              {total.notCounted > 0 && (
                <>. {copy.notCounted(total.notCounted)}</>
              )}
            </span>
            {total.notCounted > 0 && (
              <InfoTip label={copy.notCountedLabel}>
                {copy.notCountedTip}
              </InfoTip>
            )}
          </p>
          {updatedAt && (
            <p>
              {copy.updated} <LocalTime iso={updatedAt} />
            </p>
          )}
        </div>
      </div>
      <dl
        aria-label={copy.stats.label}
        className="grid grid-cols-3 divide-x border-t bg-muted/40"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="grid gap-0.5 px-(--card-spacing) py-4"
          >
            <dt className="truncate text-xs text-muted-foreground">
              {stat.label}
            </dt>
            <dd className="text-lg font-semibold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
