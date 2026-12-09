import { BanknoteIcon } from "lucide-react"

import { formatMoney, formatQuantity, formatUnitPrice } from "@/lib/money"

import { brokerageContent } from "../content"
import { holdingsValue, shareOf, sortByValue } from "../portfolio-summary"
import type { AccountHoldings, BrokeragePosition, PositionKind } from "../types"

import { HoldingRow, TickerTile } from "./holding-row"

const copy = brokerageContent.portfolio.holdings

const UNIT: Record<PositionKind, "share" | "contract" | "unit"> = {
  stock: "share",
  etf: "share",
  fund: "share",
  option: "contract",
  crypto: "unit",
  bond: "unit",
  other: "unit",
}

/**
 * Cash, then every position largest first, as a list rather than a table:
 * the value leads, and "3.5 shares at $182.31" sits underneath for whoever
 * wants it. A hairline under each holding shows its weight in the account
 * (see HoldingRow).
 * Values are exact (see lib/money).
 */
export function HoldingsList({
  holdings,
  accountName,
  fallbackCurrency,
}: {
  holdings: AccountHoldings
  accountName: string
  /** For positions that don't say their currency: the account's. */
  fallbackCurrency: string | null
}) {
  const whole = holdingsValue(holdings, fallbackCurrency)
  const weight = (cents: number | null, currency: string | null) =>
    cents !== null && currency === fallbackCurrency
      ? shareOf(cents, whole)
      : null

  return (
    <ul aria-label={copy.caption(accountName)} className="divide-y">
      {holdings.cash.map((cash) => (
        <HoldingRow
          key={cash.currency}
          tile={
            <span className="grid size-11 place-items-center rounded-md bg-muted hatch text-foreground">
              <BanknoteIcon className="size-5" />
            </span>
          }
          title={
            <>
              {brokerageContent.portfolio.account.cash}
              {holdings.cash.length > 1 && ` (${cash.currency})`}
            </>
          }
          value={formatMoney(cash.cents, cash.currency)}
          weight={weight(cash.cents, cash.currency)}
          weightSuffix={copy.weightSuffix}
        />
      ))}
      {sortByValue(holdings.positions).map((position, index) => {
        const currency = position.currency ?? fallbackCurrency
        return (
          <HoldingRow
            key={`${position.symbol}-${index}`}
            tile={<TickerTile symbol={position.symbol} />}
            title={
              <>
                {position.symbol || copy.unknown}
                {position.description && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    {position.description}
                  </span>
                )}
              </>
            }
            detail={positionDetail(position, currency)}
            value={
              position.marketValueCents !== null && currency
                ? formatMoney(position.marketValueCents, currency)
                : copy.unknown
            }
            weight={weight(position.marketValueCents, currency)}
            weightSuffix={copy.weightSuffix}
          />
        )
      })}
    </ul>
  )
}

/** "Stock · 3.5 shares at $182.31", leaving out what the brokerage didn't send. */
function positionDetail(
  position: BrokeragePosition,
  currency: string | null,
): string {
  const kind = copy.kinds[position.kind]
  if (!position.quantity) return kind
  const amount = copy.amount(
    formatQuantity(position.quantity),
    UNIT[position.kind],
  )
  const price =
    position.price && currency
      ? ` ${copy.at(formatUnitPrice(position.price, currency))}`
      : ""
  return `${kind} · ${amount}${price}`
}
