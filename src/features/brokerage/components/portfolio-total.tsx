import type { CSSProperties } from "react"

import { InfoTip } from "@/components/product/info-tip"
import { Money } from "@/components/product/money"

import { brokerageContent } from "../content"
import {
  portfolioFacts,
  TOTAL_CURRENCY,
  totalValue,
} from "../portfolio-summary"
import type { Portfolio } from "../types"

const copy = brokerageContent.portfolio

/**
 * The answer to "how's my money?": the total as the largest thing on
 * screen, then what's connected as three ruled columns.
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
    <div className="min-w-0 animate-rise" style={style}>
      <p className="font-mono text-eyebrow text-muted-foreground uppercase">
        {copy.totalLabel}
      </p>
      <p className="mt-3 text-display tabular-nums">
        <Money cents={total.cents} currency={TOTAL_CURRENCY} />
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-base text-muted-foreground">
        <span>
          {copy.totalCounted(total.counted)}
          {total.notCounted > 0 && <>. {copy.notCounted(total.notCounted)}</>}
        </span>
        {total.notCounted > 0 && (
          <InfoTip label={copy.notCountedLabel}>{copy.notCountedTip}</InfoTip>
        )}
      </p>
      <dl
        aria-label={copy.facts.label}
        className="mt-8 grid grid-cols-3 border-y"
      >
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="grid min-w-0 gap-1 border-l py-3 pl-4 first:border-l-0 first:pl-0"
          >
            <dt className="truncate font-mono text-eyebrow text-muted-foreground uppercase">
              {cell.label}
            </dt>
            <dd className="text-2xl tabular-nums">{cell.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
