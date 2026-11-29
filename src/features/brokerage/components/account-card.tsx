import { CircleAlertIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatMoney } from "@/lib/money"

import { brokerageContent } from "../content"
import { isInTotal } from "../portfolio-summary"
import type { AccountWithHoldings } from "../types"

import { LocalTime } from "./local-time"
import { PositionsTable } from "./positions-table"

const copy = brokerageContent.portfolio.account

export function AccountCard({
  account,
  name,
}: {
  account: AccountWithHoldings
  name: string
}) {
  const { holdings, totalValue } = account
  const titleId = `account-${account.id}`

  return (
    <article aria-labelledby={titleId}>
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2">
            <h3 id={titleId}>{name}</h3>
            {account.isPaper && <Badge variant="secondary">{copy.paper}</Badge>}
            {!isInTotal(account) && !account.isPaper && (
              <Badge variant="outline">{copy.notInTotal}</Badge>
            )}
          </CardTitle>
          <CardDescription>{account.maskedNumber}</CardDescription>
          <CardAction className="text-right">
            <div className="text-xs text-muted-foreground">{copy.value}</div>
            <div className="text-lg font-semibold tabular-nums">
              {totalValue
                ? formatMoney(totalValue.cents, totalValue.currency)
                : brokerageContent.portfolio.table.unknown}
            </div>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          {holdings === null ? (
            <Alert>
              <CircleAlertIcon aria-hidden />
              <AlertDescription>{copy.holdingsUnavailable}</AlertDescription>
            </Alert>
          ) : (
            <>
              {holdings.cash.length > 0 && (
                <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  {holdings.cash.map((cash) => (
                    <div key={cash.currency} className="flex gap-2">
                      <dt className="text-muted-foreground">
                        {copy.cash}
                        {holdings.cash.length > 1 && ` (${cash.currency})`}
                      </dt>
                      <dd className="font-medium tabular-nums">
                        {formatMoney(cash.cents, cash.currency)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {holdings.positions.length > 0 ? (
                <PositionsTable
                  positions={holdings.positions}
                  accountName={name}
                  fallbackCurrency={totalValue?.currency ?? null}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {account.holdingsSynced
                    ? copy.noPositions
                    : copy.loadingPositions}
                </p>
              )}
            </>
          )}
        </CardContent>

        {holdings && (
          <CardFooter className="text-xs text-muted-foreground">
            {copy.updated}&nbsp;
            <LocalTime iso={holdings.updatedAt} />
          </CardFooter>
        )}
      </Card>
    </article>
  )
}
