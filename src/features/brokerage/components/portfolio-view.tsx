import { PlusIcon } from "lucide-react"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { routes } from "@/config/routes"
import { formatMoney } from "@/lib/money"

import { brokerageContent } from "../content"
import {
  groupByConnection,
  TOTAL_CURRENCY,
  totalValue,
} from "../portfolio-summary"
import type { Portfolio } from "../types"

import { ConnectionGroup } from "./connection-group"
import { PortfolioSync } from "./portfolio-sync"

const copy = brokerageContent.portfolio

/**
 * The user's real portfolio: a total, then each brokerage and its accounts.
 * While SnapTrade is still syncing, a banner waits for its webhooks.
 */
export function PortfolioView({
  portfolio,
  syncing,
  eventsVersion,
}: {
  portfolio: Portfolio
  syncing: boolean
  eventsVersion: string | null
}) {
  const total = totalValue(portfolio)

  return (
    <section aria-labelledby="portfolio-title" className="space-y-8">
      <h2 id="portfolio-title" className="sr-only">
        {copy.title}
      </h2>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {copy.totalLabel}
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
            {formatMoney(total.cents, TOTAL_CURRENCY)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {copy.totalCounted(total.counted)}
            {total.notCounted > 0 && <>. {copy.notCounted(total.notCounted)}</>}
          </p>
        </div>
        <Link
          href={routes.connectBrokerage}
          className={buttonVariants({ variant: "outline" })}
        >
          <PlusIcon aria-hidden />
          {copy.connectAnother}
        </Link>
      </div>

      {syncing && (
        <PortfolioSync key={eventsVersion ?? "none"} since={eventsVersion} />
      )}

      {groupByConnection(portfolio).map(({ connection, accounts }) => (
        <ConnectionGroup
          key={connection.id}
          connection={connection}
          accounts={accounts}
          syncing={syncing}
        />
      ))}
    </section>
  )
}
