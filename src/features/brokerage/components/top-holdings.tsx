import type { CSSProperties } from "react"

import { SectionHeading } from "@/components/product/section-heading"
import { formatMoneyRounded } from "@/lib/money"

import { brokerageContent } from "../content"
import { TOTAL_CURRENCY, type TotalScope } from "../portfolio-summary"
import { topHoldings } from "../top-holdings"
import type { Portfolio } from "../types"

import { HoldingRow, TickerTile } from "./holding-row"

const copy = brokerageContent.portfolio.topHoldings
const kinds = brokerageContent.portfolio.holdings.kinds

/**
 * "What you own most": the largest holdings added up across accounts, each
 * with its share of the money, so a fund held in two places reads as one.
 * Hidden when no positions loaded.
 */
export function TopHoldings({
  portfolio,
  scope,
  style,
}: {
  portfolio: Portfolio
  scope: TotalScope
  /** Entrance order (`--i`, see `animate-rise`). */
  style?: CSSProperties
}) {
  const { holdings, others } = topHoldings(portfolio, { scope })
  if (holdings.length === 0) return null

  return (
    <section
      aria-labelledby="top-holdings-title"
      className="grid animate-rise gap-6"
      style={style}
    >
      <SectionHeading
        eyebrow={brokerageContent.portfolio.eyebrowIn(copy.eyebrow, scope)}
        title={copy.title}
        id="top-holdings-title"
        description={copy.description}
      />
      <div className="grid gap-3">
        <ol aria-label={copy.listLabel} className="divide-y border-y">
          {holdings.map((holding) => (
            <HoldingRow
              key={holding.symbol}
              tile={<TickerTile symbol={holding.symbol} />}
              title={
                <>
                  {holding.symbol}
                  {holding.description && (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      {holding.description}
                    </span>
                  )}
                </>
              }
              detail={`${kinds[holding.kind]} · ${copy.inAccounts(holding.accounts)}`}
              value={formatMoneyRounded(holding.cents, TOTAL_CURRENCY)}
              weight={holding.share}
              weightSuffix={copy.shareSuffix}
            />
          ))}
        </ol>
        {others > 0 && (
          <p className="text-sm text-muted-foreground">{copy.others(others)}</p>
        )}
      </div>
    </section>
  )
}
