import type { CSSProperties } from "react"

import { InfoTip } from "@/components/product/info-tip"
import { Money } from "@/components/product/money"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

import { brokerageContent } from "../content"
import {
  portfolioFacts,
  TOTAL_CURRENCY,
  totalValue,
} from "../portfolio-summary"
import type { Portfolio } from "../types"

const copy = brokerageContent.portfolio

/**
 * The answer to "how's my money?": a card with the total as the largest
 * thing on screen, then what's connected as three ruled columns along its
 * foot.
 */
export function PortfolioTotal({
  portfolio,
  style,
}: {
  portfolio: Portfolio
  /** Entrance order (`--i`, see `animate-rise`). */
  style?: CSSProperties
}) {
  const total = totalValue(portfolio)
  const facts = portfolioFacts(portfolio)
  const cells = [
    { label: copy.facts.accounts, value: facts.accounts },
    { label: copy.facts.brokerages, value: facts.brokerages },
    { label: copy.facts.holdings, value: facts.holdings },
  ]

  return (
    <Card className="min-w-0 animate-rise gap-6" style={style}>
      <CardContent className="grid gap-2">
        <p className="font-mono text-eyebrow text-muted-foreground uppercase">
          {copy.totalLabel}
        </p>
        <p className="text-display tabular-nums">
          <Money cents={total.cents} currency={TOTAL_CURRENCY} />
        </p>
        <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
          <span>
            {copy.totalCounted(total.counted)}
            {total.notCounted > 0 && <>. {copy.notCounted(total.notCounted)}</>}
          </span>
          {total.notCounted > 0 && (
            <InfoTip label={copy.notCountedLabel}>{copy.notCountedTip}</InfoTip>
          )}
        </p>
      </CardContent>
      <CardFooter className="bg-transparent p-0">
        <dl aria-label={copy.facts.label} className="grid w-full grid-cols-3">
          {cells.map((cell) => (
            <div
              key={cell.label}
              className="grid min-w-0 gap-1 border-l px-3.5 py-4 first:border-l-0 first:pl-(--card-spacing) sm:px-(--card-spacing)"
            >
              <dt className="truncate font-mono text-eyebrow text-muted-foreground uppercase">
                {cell.label}
              </dt>
              <dd className="text-2xl tabular-nums">{cell.value}</dd>
            </div>
          ))}
        </dl>
      </CardFooter>
    </Card>
  )
}
