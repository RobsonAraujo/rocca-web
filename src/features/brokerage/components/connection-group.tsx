import { ClockIcon, LinkIcon } from "lucide-react"

import { Notice } from "@/components/product/notice"
import { toneClasses } from "@/components/product/tone"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

import { brokerageContent } from "../content"
import { accountName } from "../portfolio-summary"
import type { AccountWithHoldings, BrokerageConnection } from "../types"

import { AccountRow } from "./account-row"
import { ConnectionMenu } from "./connection-menu"
import { ReconnectButton } from "./reconnect-button"

const copy = brokerageContent.connection

/**
 * One brokerage login: its name and status, a calm notice when it needs
 * attention, then its accounts as rows. Managing the connection lives in
 * the "⋯" menu, so nothing destructive sits next to the money.
 */
export function ConnectionGroup({
  connection,
  accounts,
  syncing,
}: {
  connection: BrokerageConnection
  accounts: readonly AccountWithHoldings[]
  /** The portfolio is still syncing, so an empty connection may just be early. */
  syncing: boolean
}) {
  const titleId = `connection-${connection.id}`
  const { brokerageName } = connection

  return (
    <section aria-labelledby={titleId} className="grid gap-3">
      <div className="flex items-center gap-3">
        <Avatar className="size-10 rounded-xl after:rounded-xl">
          {connection.logoUrl && (
            <AvatarImage
              src={connection.logoUrl}
              alt=""
              className="rounded-xl"
            />
          )}
          <AvatarFallback className="rounded-xl text-xs font-semibold">
            {brokerageName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
          <h3 id={titleId} className="truncate text-base font-medium">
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
        connection.degraded && (
          <Notice tone="learn" icon={ClockIcon}>
            {copy.degradedHint(brokerageName)}
          </Notice>
        )
      )}

      {accounts.length === 0 && !syncing && (
        <p className="text-sm text-muted-foreground">
          {copy.noAccounts(brokerageName)}
        </p>
      )}

      {accounts.length > 0 && (
        <ul className="grid gap-2">
          {accounts.map((account) => (
            <li key={account.id}>
              <AccountRow
                account={account}
                name={accountName(account, connection)}
                brokerageName={brokerageName}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
