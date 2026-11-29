import { BanknoteIcon } from "lucide-react"

import { IconTile } from "@/components/product/tone"
import { formatMoney, formatQuantity, formatUnitPrice } from "@/lib/money"

import { brokerageContent } from "../content"
import { sortByValue } from "../portfolio-summary"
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
 * wants it. Values are exact (see lib/money).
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
  return (
    <ul aria-label={copy.caption(accountName)} className="divide-y">
      {holdings.cash.map((cash) => (
        <li key={cash.currency} className="flex items-center gap-3 py-3">
          <IconTile icon={BanknoteIcon} tone="brand" />
          <span className="min-w-0 flex-1 font-medium">
            {brokerageContent.portfolio.account.cash}
            {holdings.cash.length > 1 && ` (${cash.currency})`}
          </span>
          <span className="font-medium tabular-nums">
            {formatMoney(cash.cents, cash.currency)}
          </span>
        </li>
      ))}
      {sortByValue(holdings.positions).map((position, index) => {
        const currency = position.currency ?? fallbackCurrency
        return (
          <li
            key={`${position.symbol}-${index}`}
            className="flex items-center gap-3 py-3"
          >
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-xs font-semibold"
            >
              {position.symbol.slice(0, 4) || "?"}
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="truncate font-medium">
                {position.symbol || copy.unknown}
                {position.description && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    {position.description}
                  </span>
                )}
              </span>
              <span className="truncate text-sm text-muted-foreground">
                {positionDetail(position, currency)}
              </span>
            </span>
            <span className="font-medium tabular-nums">
              {position.marketValueCents !== null && currency
                ? formatMoney(position.marketValueCents, currency)
                : copy.unknown}
            </span>
          </li>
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
