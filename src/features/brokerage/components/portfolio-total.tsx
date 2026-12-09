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

/** Entrance order for the figures, 70ms apart (see `animate-rise`). */
const rise = (index: number) => ({ "--i": index }) as CSSProperties

/**
 * The answer to "how's my money?": the total, as the largest thing on
 * screen, then a ruled row of counts (what's connected) underneath.
 */
export function PortfolioTotal({ portfolio }: { portfolio: Portfolio }) {
  const total = totalValue(portfolio)
  const facts = portfolioFacts(portfolio)
  const cells = [
    { label: copy.facts.accounts, value: facts.accounts },
    { label: copy.facts.brokerages, value: facts.brokerages },
    { label: copy.facts.holdings, value: facts.holdings },
  ]

  return (
    <div className="min-w-0">
      <p className="animate-rise font-mono text-eyebrow text-muted-foreground uppercase">
        {copy.totalLabel}
      </p>
      <p className="mt-4 animate-rise text-display" style={rise(1)}>
        <Money cents={total.cents} currency={TOTAL_CURRENCY} />
      </p>
      <p
        className="mt-4 flex animate-rise flex-wrap items-center gap-x-1.5 text-base text-muted-foreground"
        style={rise(2)}
      >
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
        className="mt-8 grid animate-rise grid-cols-3 border-y"
        style={rise(3)}
      >
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="grid gap-1 border-l py-3 pl-4 first:border-l-0 first:pl-0"
          >
            <dt className="font-mono text-eyebrow text-muted-foreground uppercase">
              {cell.label}
            </dt>
            <dd className="text-2xl tabular-nums">{cell.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
