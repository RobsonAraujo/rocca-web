import { ClockIcon, LinkIcon } from "lucide-react"

import { Notice } from "@/components/product/notice"
import { toneClasses } from "@/components/product/tone"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"
import { accountName, isInTotal, shareOf } from "../portfolio-summary"
import type { AccountWithHoldings, BrokerageConnection } from "../types"

import { AccountRow } from "./account-row"
import { ConnectionMenu } from "./connection-menu"
import { ReconnectButton } from "./reconnect-button"

const copy = brokerageContent.connection

/**
 * One brokerage login: a header row on a strong rule (name, status, ⋯),
 * a calm notice when it needs attention, then its accounts as ledger rows. Managing the connection lives in
 * the "⋯" menu, so nothing destructive sits next to the money.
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
          <h3 id={titleId} className="truncate text-base font-medium">
            {brokerageName}
          </h3>
          {connection.disabled ? (
            <Badge
              className={cn("font-mono uppercase", toneClasses.attention.tile)}
            >
              {copy.needsReconnect}
            </Badge>
          ) : (
            connection.degraded && (
              <Badge variant="outline" className="font-mono uppercase">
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

      {connection.disabled ? (
        <Notice
          className="mb-2"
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
        connection.degraded && (
          <Notice tone="learn" icon={ClockIcon} className="mb-2">
            {copy.degradedHint(brokerageName)}
          </Notice>
        )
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
