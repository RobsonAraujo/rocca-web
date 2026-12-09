import { PlusIcon } from "lucide-react"
import Link from "next/link"

import { SectionHeading } from "@/components/product/section-heading"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"
import { groupByConnection, totalValue } from "../portfolio-summary"
import type { Portfolio } from "../types"

import { ConnectionGroup } from "./connection-group"

const copy = brokerageContent.portfolio

/**
 * Every brokerage and its accounts as a ruled ledger: a strong rule per
 * brokerage, a hairline per account, and a last row to add one more.
 */
export function AccountsLedger({
  portfolio,
  syncing,
}: {
  portfolio: Portfolio
  syncing: boolean
}) {
  const total = totalValue(portfolio).cents

  return (
    <section aria-labelledby="accounts-title" className="grid gap-6">
      <SectionHeading
        eyebrow={copy.accounts.eyebrow}
        title={copy.accounts.title}
        id="accounts-title"
        description={copy.accounts.description}
      />
      <div className="grid gap-8">
        {groupByConnection(portfolio).map(({ connection, accounts }) => (
          <ConnectionGroup
            key={connection.id}
            connection={connection}
            accounts={accounts}
            syncing={syncing}
            totalCents={total}
          />
        ))}
      </div>
      <Link
        href={routes.connectBrokerage}
        className="flex min-h-14 items-center gap-3 border-y px-2 text-base font-medium text-brand transition-colors duration-300 ease-out-quint outline-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <PlusIcon aria-hidden className="size-4" />
        {copy.connectAnother}
      </Link>
    </section>
  )
}
