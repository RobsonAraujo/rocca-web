import { ClockIcon, LinkIcon } from "lucide-react"

import { Notice } from "@/components/product/notice"
import { toneClasses } from "@/components/product/tone"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

import { brokerageContent } from "../content"
import { accountName, isInTotal, shareOf } from "../portfolio-summary"
import type { AccountWithHoldings, BrokerageConnection } from "../types"

import { AccountRow } from "./account-row"
import { ConnectionMenu } from "./connection-menu"
import { ReconnectButton } from "./reconnect-button"

const copy = brokerageContent.connection

/**
 * One brokerage login as a grouped list: a header row (logo, name, status,
 * ⋯), a calm notice when it needs attention, then its accounts as rows.
 * Managing the connection lives in the "⋯" menu, so nothing destructive
 * sits next to the money.
 */
export function ConnectionGroup({
  connection,
  accounts,
  syncing,
  totalCents,
}: {
  connection: BrokerageConnection
  accounts: readonly AccountWithHoldings[]
  /** The portfolio is still syncing, so an empty connection may just be early. */
  syncing: boolean
  /** The portfolio total, so each account can show its share of it. */
  totalCents: number
}) {
  const titleId = `connection-${connection.id}`
  const { brokerageName } = connection

  return (
    <section
      aria-labelledby={titleId}
      className="grid overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
    >
      <div className="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-5">
        <Avatar className="size-9 rounded-lg after:rounded-lg">
          {connection.logoUrl && (
            <AvatarImage
              src={connection.logoUrl}
              alt=""
              className="rounded-lg"
            />
          )}
          <AvatarFallback className="rounded-lg text-xs font-semibold">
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
        <ConnectionMenu
          connectionId={connection.id}
          brokerageName={brokerageName}
        />
      </div>

      {(connection.disabled || connection.degraded) && (
        // Padding on a wrapper: the notice is full width, so margins on it
        // would push it past the card's edge.
        <div className="px-3 pb-3 sm:px-4">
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
        <p className="border-t px-4 py-4 text-sm text-muted-foreground sm:px-5">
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
                share={
                  isInTotal(account) && account.totalValue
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
