import { BanknoteIcon } from "lucide-react"

import { formatMoney, formatQuantity, formatUnitPrice } from "@/lib/money"

import { formatShare } from "../allocation"
import { brokerageContent } from "../content"
import { holdingsValue, shareOf, sortByValue } from "../portfolio-summary"
import type { AccountHoldings, BrokeragePosition, PositionKind } from "../types"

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
 * wants it. A thin bar under each holding shows its weight in the account.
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
        <Row
          key={cash.currency}
          tile={
            <span className="grid size-11 place-items-center rounded-full bg-brand-50 text-brand">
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
        />
      ))}
      {sortByValue(holdings.positions).map((position, index) => {
        const currency = position.currency ?? fallbackCurrency
        return (
          <Row
            key={`${position.symbol}-${index}`}
            tile={
              <span className="grid size-11 place-items-center rounded-full bg-muted font-mono text-xs font-medium">
                {/* Five fit the tile in mono: whole mutual fund tickers (FXAIX). */}
                {position.symbol.slice(0, 5) || "?"}
              </span>
            }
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
          />
        )
      })}
    </ul>
  )
}

function Row({
  tile,
  title,
  detail,
  value,
  weight,
}: {
  tile: React.ReactNode
  title: React.ReactNode
  detail?: string
  value: string
  weight: number | null
}) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3">
      <span aria-hidden>{tile}</span>
      <span className="grid min-w-0 gap-0.5">
        <span className="truncate font-medium">{title}</span>
        {detail && (
          <span className="truncate text-sm text-muted-foreground">
            {detail}
          </span>
        )}
      </span>
      <span className="grid justify-items-end gap-0.5">
        <span className="font-medium tabular-nums">{value}</span>
        {weight !== null && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatShare(weight)}
            <span className="sr-only">{copy.weightSuffix}</span>
          </span>
        )}
      </span>
      {weight !== null && (
        <span
          aria-hidden
          className="col-start-2 col-end-4 h-1 overflow-hidden rounded-full bg-muted"
        >
          <span
            className="block h-full animate-grow-x rounded-full bg-brand"
            style={{ width: `${weight * 100}%` }}
          />
        </span>
      )}
    </li>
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
