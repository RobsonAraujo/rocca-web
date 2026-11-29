import { ChevronRightIcon, CircleAlertIcon } from "lucide-react"

import { InfoTip } from "@/components/product/info-tip"
import { Money } from "@/components/product/money"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { formatMoney } from "@/lib/money"

import { brokerageContent } from "../content"
import { isInTotal } from "../portfolio-summary"
import type { AccountWithHoldings } from "../types"

import { AccountSheet } from "./account-sheet"
import { HoldingsList } from "./holdings-list"
import { LocalTime } from "./local-time"

const copy = brokerageContent.portfolio.account

/**
 * An account as one row: name, status and value. Selecting it opens the
 * detail (cash and every position), so the first screen stays calm.
 */
export function AccountRow({
  account,
  name,
  brokerageName,
}: {
  account: AccountWithHoldings
  name: string
  brokerageName: string
}) {
  const titleId = `account-${account.id}`
  const value = account.totalValue && (
    <Money
      cents={account.totalValue.cents}
      currency={account.totalValue.currency}
    />
  )

  return (
    <article aria-labelledby={titleId}>
      <AccountSheet
        eyebrow={`${brokerageName} · ${account.maskedNumber}`}
        title={name}
        trigger={
          <>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="flex min-w-0 items-center gap-2">
                <span id={titleId} className="truncate text-sm font-medium">
                  {name}
                </span>
                <AccountBadges account={account} />
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {account.maskedNumber} · {rowStatus(account)}
              </span>
            </span>
            <span className="text-sm font-medium tabular-nums">
              {account.totalValue
                ? formatMoney(
                    account.totalValue.cents,
                    account.totalValue.currency,
                  )
                : brokerageContent.portfolio.holdings.unknown}
            </span>
            <ChevronRightIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
            />
          </>
        }
      >
        <div className="grid gap-5">
          <div className="grid gap-2">
            <p className="text-title">
              {value ?? brokerageContent.portfolio.holdings.unknown}
            </p>
            {account.isPaper && (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Badge variant="secondary">{copy.paper}</Badge>
                <InfoTip label={copy.paperLabel}>{copy.paperTip}</InfoTip>
              </p>
            )}
          </div>
          {account.holdings === null ? (
            <Alert>
              <CircleAlertIcon aria-hidden />
              <AlertDescription>{copy.holdingsUnavailable}</AlertDescription>
            </Alert>
          ) : account.holdings.positions.length === 0 &&
            account.holdings.cash.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {account.holdingsSynced
                ? copy.noPositions
                : copy.loadingPositions}
            </p>
          ) : (
            <HoldingsList
              holdings={account.holdings}
              accountName={name}
              fallbackCurrency={account.totalValue?.currency ?? null}
            />
          )}
          {account.holdings && (
            <p className="text-xs text-muted-foreground">
              {copy.updated}&nbsp;
              <LocalTime iso={account.holdings.updatedAt} />
            </p>
          )}
        </div>
      </AccountSheet>
    </article>
  )
}

function AccountBadges({ account }: { account: AccountWithHoldings }) {
  if (account.isPaper) return <Badge variant="secondary">{copy.paper}</Badge>
  if (!isInTotal(account)) {
    return <Badge variant="outline">{copy.notInTotal}</Badge>
  }
  return null
}

/** The row's second line: how many holdings, or why there are none. */
function rowStatus(account: AccountWithHoldings): string {
  if (account.holdings === null) return copy.holdingsUnavailableShort
  const count = account.holdings.positions.length
  if (count > 0) return copy.holdingsCount(count)
  return account.holdingsSynced ? copy.noPositions : copy.loadingPositions
}
