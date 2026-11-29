import { CircleAlertIcon, ClockIcon } from "lucide-react"

import { toneClasses } from "@/components/product/tone"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"
import { accountName } from "../portfolio-summary"
import type { AccountWithHoldings, BrokerageConnection } from "../types"

import { AccountCard } from "./account-card"
import { ConnectionActions } from "./connection-actions"

const copy = brokerageContent.connection

/** One brokerage login: its status, its actions, then its accounts. */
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

  return (
    <section aria-labelledby={titleId} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="size-9 rounded-lg">
            {connection.logoUrl && (
              <AvatarImage src={connection.logoUrl} alt="" />
            )}
            <AvatarFallback className="rounded-lg">
              {connection.brokerageName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h2 id={titleId} className="text-lg font-semibold">
            {connection.brokerageName}
          </h2>
          {connection.disabled ? (
            <Badge className={cn(toneClasses.attention.tile)}>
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
        <ConnectionActions
          connectionId={connection.id}
          brokerageName={connection.brokerageName}
          disabled={connection.disabled}
        />
      </div>

      {(connection.disabled || connection.degraded) && (
        <Alert>
          <CircleAlertIcon aria-hidden />
          <AlertDescription>
            {connection.disabled
              ? copy.needsReconnectHint(connection.brokerageName)
              : copy.degradedHint(connection.brokerageName)}
          </AlertDescription>
        </Alert>
      )}

      {accounts.length === 0 && !syncing && (
        <p className="text-sm text-muted-foreground">
          {copy.noAccounts(connection.brokerageName)}
        </p>
      )}

      {accounts.map((account) => (
        <AccountCard
          key={account.id}
          account={account}
          name={accountName(account, connection)}
        />
      ))}
    </section>
  )
}
