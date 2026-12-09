import { PlusIcon } from "lucide-react"
import Link from "next/link"

import { SectionHeading } from "@/components/product/section-heading"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"
import {
  groupByConnection,
  type TotalScope,
  totalValue,
} from "../portfolio-summary"
import type { Portfolio } from "../types"

import { ConnectionGroup } from "./connection-group"

const copy = brokerageContent.portfolio

/**
 * Every brokerage and its accounts as a ledger: column labels on wide
 * screens, one ruled block per brokerage, and a last row to add one more.
 */
export function AccountsLedger({
  portfolio,
  scope,
  syncing,
}: {
  portfolio: Portfolio
  scope: TotalScope
  syncing: boolean
}) {
  const total = totalValue(portfolio, scope).cents

  return (
    <section aria-labelledby="accounts-title" className="grid gap-6">
      <SectionHeading
        eyebrow={copy.accounts.eyebrow}
        title={copy.accounts.title}
        id="accounts-title"
        description={copy.accounts.description}
      />
      <div className="grid gap-8">
        {/* Labels for the row columns (see AccountRow); each row also says its share aloud. */}
        <p
          aria-hidden
          className="-mb-6 hidden items-center gap-4 px-2 font-mono text-eyebrow text-muted-foreground uppercase sm:flex"
        >
          <span className="flex-1">{copy.accounts.columns.account}</span>
          <span className="w-32">{copy.accounts.columns.share}</span>
          <span className="w-32 text-right">{copy.accounts.columns.value}</span>
          <span className="w-4" />
        </p>
        {groupByConnection(portfolio).map(({ connection, accounts }) => (
          <ConnectionGroup
            key={connection.id}
            connection={connection}
            accounts={accounts}
            syncing={syncing}
            scope={scope}
            totalCents={total}
          />
        ))}
      </div>
      <Link
        href={routes.connectBrokerage}
        className="flex min-h-14 items-center gap-3 border-y px-2 text-base font-medium text-brand transition-colors outline-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <PlusIcon aria-hidden className="size-4" />
        {copy.connectAnother}
      </Link>
    </section>
  )
}
