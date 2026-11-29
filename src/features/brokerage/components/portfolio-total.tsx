import { InfoTip } from "@/components/product/info-tip"
import { Money } from "@/components/product/money"

import { brokerageContent } from "../content"
import { TOTAL_CURRENCY, totalValue } from "../portfolio-summary"
import type { Portfolio } from "../types"

const copy = brokerageContent.portfolio

/** The answer to "how's my money?": the total, as the largest thing on screen. */
export function PortfolioTotal({ portfolio }: { portfolio: Portfolio }) {
  const total = totalValue(portfolio)

  return (
    <div className="min-w-0">
      <p className="text-eyebrow text-muted-foreground uppercase">
        {copy.totalLabel}
      </p>
      <p className="mt-3 text-display">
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
    </div>
  )
}
