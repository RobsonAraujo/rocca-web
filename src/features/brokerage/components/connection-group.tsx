import { ClockIcon, LinkIcon } from "lucide-react"

import { Notice } from "@/components/product/notice"
import { toneClasses } from "@/components/product/tone"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatMoney } from "@/lib/money"

import { brokerageContent } from "../content"
import {
  accountName,
  countsIn,
  shareOf,
  TOTAL_CURRENCY,
  type TotalScope,
} from "../portfolio-summary"
import type { AccountWithHoldings, BrokerageConnection } from "../types"

import { AccountRow } from "./account-row"
import { ConnectionMenu } from "./connection-menu"
import { ReconnectButton } from "./reconnect-button"

const copy = brokerageContent.connection

/**
 * One brokerage login as a ledger block: an ink-ruled header row (logo,
 * name, status, its subtotal, ⋯), a calm notice when it needs attention,
 * then its accounts as ruled rows.
 * Managing the connection lives in the "⋯" menu, so nothing destructive
 * sits next to the money.
 */
export function ConnectionGroup({
  connection,
  accounts,
  syncing,
  scope,
  totalCents,
}: {
  connection: BrokerageConnection
  accounts: readonly AccountWithHoldings[]
  /** The portfolio is still syncing, so an empty connection may just be early. */
  syncing: boolean
  /** Which accounts the total adds up (see TotalScope). */
  scope: TotalScope
  /** The portfolio total, so each account can show its share of it. */
  totalCents: number
}) {
  const titleId = `connection-${connection.id}`
  const { brokerageName } = connection
  const counted = accounts.filter((account) => countsIn(account, scope))
  const subtotal = counted.reduce(
    (sum, account) => sum + (account.totalValue?.cents ?? 0),
    0,
  )

  return (
    <section aria-labelledby={titleId} className="grid">
      <div className="flex min-h-14 items-center gap-3 border-t border-foreground py-2">
        <Avatar className="size-8 rounded-md after:rounded-md">
          {connection.logoUrl && (
            <AvatarImage
              src={connection.logoUrl}
              alt=""
              className="rounded-md"
            />
          )}
          <AvatarFallback className="rounded-md font-mono text-xs font-medium">
            {brokerageName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
          <h3 id={titleId} className="truncate text-base font-semibold">
            {brokerageName}
          </h3>
          {connection.disabled ? (
            <Badge className={toneClasses.attention.tile}>
              {copy.needsReconnect}
            </Badge>
          ) : (
            connection.degraded && (
              <Badge variant="outline">
                <ClockIcon aria-hidden />
                {copy.degraded}
              </Badge>
            )
          )}
        </div>
        {/* -mr-3 lines it up with the account values: the menu button is
            wider than a row's chevron. */}
        {counted.length > 0 && (
          <p className="-mr-3 shrink-0 text-right text-base font-semibold tabular-nums sm:w-32">
            {formatMoney(subtotal, TOTAL_CURRENCY)}
          </p>
        )}
        <ConnectionMenu
          connectionId={connection.id}
          brokerageName={brokerageName}
        />
      </div>

      {(connection.disabled || connection.degraded) && (
        <div className="pb-2">
          {connection.disabled ? (
            <Notice
              tone="attention"
              icon={LinkIcon}
              action={
                <ReconnectButton
                  connectionId={connection.id}
                  brokerageName={brokerageName}
                />
              }
            >
              {copy.needsReconnectHint(brokerageName)}
            </Notice>
          ) : (
            <Notice tone="learn" icon={ClockIcon}>
              {copy.degradedHint(brokerageName)}
            </Notice>
          )}
        </div>
      )}

      {accounts.length === 0 && !syncing && (
        <p className="border-t py-4 text-sm text-muted-foreground">
          {copy.noAccounts(brokerageName)}
        </p>
      )}

      {accounts.length > 0 && (
        <ul className="divide-y border-t">
          {accounts.map((account) => (
            <li key={account.id}>
              <AccountRow
                account={account}
                name={accountName(account, connection)}
                brokerageName={brokerageName}
                inTotal={countsIn(account, scope)}
                share={
                  countsIn(account, scope) && account.totalValue
                    ? shareOf(account.totalValue.cents, totalCents)
                    : null
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
