import { ChevronRightIcon, CircleAlertIcon } from "lucide-react"

import { InfoTip } from "@/components/product/info-tip"
import { Money } from "@/components/product/money"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { formatMoney } from "@/lib/money"

import { formatShare } from "../allocation"
import { brokerageContent } from "../content"
import type { AccountWithHoldings } from "../types"

import { AccountSheet } from "./account-sheet"
import { HoldingsList } from "./holdings-list"
import { LocalTime } from "./local-time"

const copy = brokerageContent.portfolio.account

/**
 * An account as one list row: name and status, its share of the total,
 * the value and a chevron. Selecting it opens the detail (cash and every
 * position), so the first screen stays calm.
 */
export function AccountRow({
  account,
  name,
  brokerageName,
  inTotal,
  share,
}: {
  account: AccountWithHoldings
  name: string
  brokerageName: string
  /** Whether the portfolio total adds this account up (see TotalScope). */
  inTotal: boolean
  /** Part of the portfolio total, or null when it isn't in the total. */
  share: number | null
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
            <span className="grid min-w-0 flex-1 gap-1">
              <span className="flex min-w-0 items-center gap-2">
                <span id={titleId} className="truncate font-medium">
                  {name}
                </span>
                <AccountBadges account={account} inTotal={inTotal} />
              </span>
              <span className="truncate text-sm text-muted-foreground">
                <span className="font-mono text-xs">
                  {account.maskedNumber}
                </span>
                {" · "}
                {rowStatus(account)}
              </span>
            </span>
            {share !== null ? (
              <ShareBar share={share} />
            ) : (
              // Holds the column, so values line up under the ledger's labels.
              <span aria-hidden className="hidden w-32 shrink-0 sm:block" />
            )}
            <span className="shrink-0 text-right text-base font-medium tabular-nums sm:w-32">
              {account.totalValue
                ? formatMoney(
                    account.totalValue.cents,
                    account.totalValue.currency,
                  )
                : brokerageContent.portfolio.holdings.unknown}
            </span>
            <ChevronRightIcon
              aria-hidden
              className="-mr-1 size-5 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-foreground"
            />
          </>
        }
      >
        <div className="grid gap-5">
          <div className="grid gap-2">
            <p className="text-title tabular-nums">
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

/** The account's slice of the total: a hairline bar and its percent. */
function ShareBar({ share }: { share: number }) {
  return (
    <span className="hidden w-32 shrink-0 items-center gap-3 sm:flex">
      <span aria-hidden className="h-1 flex-1 bg-muted">
        <span
          className="block h-full animate-grow-x bg-brand-800"
          style={{ width: `${share * 100}%` }}
        />
      </span>
      <span className="w-9 text-right font-mono text-xs text-muted-foreground tabular-nums">
        {formatShare(share)}
        <span className="sr-only">
          {brokerageContent.portfolio.accounts.shareSuffix}
        </span>
      </span>
    </span>
  )
}

function AccountBadges({
  account,
  inTotal,
}: {
  account: AccountWithHoldings
  inTotal: boolean
}) {
  if (account.isPaper) {
    return <Badge variant="secondary">{copy.paper}</Badge>
  }
  if (!inTotal) {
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
