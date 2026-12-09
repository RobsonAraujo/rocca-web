import type { CSSProperties } from "react"

import { InfoTip } from "@/components/product/info-tip"
import { Money } from "@/components/product/money"
import { formatMoneyRounded } from "@/lib/money"

import { formatShare } from "../allocation"
import { brokerageContent } from "../content"
import { portfolioHighlights } from "../highlights"
import {
  dataAsOf,
  TOTAL_CURRENCY,
  type TotalScope,
  totalValue,
} from "../portfolio-summary"
import type { Portfolio } from "../types"

import { LocalTime } from "./local-time"

const copy = brokerageContent.portfolio
const unknown = copy.holdings.unknown

/**
 * The answer to "how's my money?": the total as the largest thing on
 * screen, how fresh it is, then three facts in ruled columns: cash sitting
 * idle, the largest holding and how many there are. With only paper
 * accounts, it says plainly that the money is pretend.
 */
export function PortfolioTotal({
  portfolio,
  scope,
  style,
}: {
  portfolio: Portfolio
  scope: TotalScope
  /** Entrance order (`--i`, see `animate-rise`). */
  style?: CSSProperties
}) {
  const paper = scope === "paper"
  const total = totalValue(portfolio, scope)
  const asOf = dataAsOf(portfolio, scope)
  const { cash, largest, holdings, accounts } = portfolioHighlights(
    portfolio,
    scope,
  )
  const cells = [
    {
      label: copy.highlights.cash,
      value: cash ? formatMoneyRounded(cash.cents, TOTAL_CURRENCY) : unknown,
      detail: cash && cash.share !== null && (
        <>
          {formatShare(cash.share)}
          <span className="sr-only">{copy.highlights.ofYourMoney}</span>
        </>
      ),
    },
    {
      label: copy.highlights.largest,
      value: largest?.symbol ?? unknown,
      detail:
        largest &&
        `${formatMoneyRounded(largest.cents, TOTAL_CURRENCY)} · ${formatShare(largest.share)}`,
    },
    {
      label: copy.highlights.holdings,
      value: String(holdings),
      detail: accounts > 0 && copy.topHoldings.inAccounts(accounts),
    },
  ]

  return (
    <div className="min-w-0 animate-rise" style={style}>
      <p className="flex items-center gap-1.5 font-mono text-eyebrow text-muted-foreground uppercase">
        {paper ? copy.paper.totalLabel : copy.totalLabel}
        {paper && (
          <InfoTip label={copy.paper.tipLabel}>{copy.paper.tip}</InfoTip>
        )}
      </p>
      <p className="mt-3 text-display tabular-nums">
        <Money cents={total.cents} currency={TOTAL_CURRENCY} />
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-base text-muted-foreground">
        <span>
          {paper
            ? copy.paper.counted(total.counted)
            : copy.totalCounted(total.counted)}
          {total.notCounted > 0 && <>. {copy.notCounted(total.notCounted)}</>}
        </span>
        {total.notCounted > 0 && (
          <InfoTip label={copy.notCountedLabel}>
            {paper ? copy.paper.notCountedTip : copy.notCountedTip}
          </InfoTip>
        )}
      </p>
      {asOf && (
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {copy.asOf} <LocalTime iso={asOf} />
        </p>
      )}
      <dl
        aria-label={copy.highlights.label}
        className="mt-8 grid grid-cols-3 border-y"
      >
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="grid min-w-0 content-start gap-1 border-l py-3 pl-3 first:border-l-0 first:pl-0 sm:pl-4"
          >
            <dt className="min-h-8 font-mono text-eyebrow text-balance text-muted-foreground uppercase sm:min-h-0">
              {cell.label}
            </dt>
            <dd className="truncate text-xl tabular-nums sm:text-2xl">
              {cell.value}
            </dd>
            {cell.detail && (
              <dd className="truncate font-mono text-xs text-muted-foreground tabular-nums">
                {cell.detail}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  )
}
