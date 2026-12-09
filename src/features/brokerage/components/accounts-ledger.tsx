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
 * Every brokerage and its accounts, like a native app's settings: one
 * grouped list per brokerage, and a last group to add one more.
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
    <section aria-labelledby="accounts-title" className="grid gap-4 pt-4">
      <SectionHeading
        eyebrow={copy.accounts.eyebrow}
        title={copy.accounts.title}
        id="accounts-title"
        description={copy.accounts.description}
        className="px-1"
      />
      <div className="grid gap-4">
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
        className="flex min-h-14 press items-center gap-3 rounded-xl bg-card px-4 text-base font-medium text-brand ring-1 ring-foreground/10 transition outline-none hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid sm:px-5"
      >
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-full bg-brand-50"
        >
          <PlusIcon className="size-4" />
        </span>
        {copy.connectAnother}
      </Link>
    </section>
  )
}
