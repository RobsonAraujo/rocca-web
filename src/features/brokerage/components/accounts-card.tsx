import { PlusIcon, WalletIcon } from "lucide-react"
import Link from "next/link"

import { IconCardHeader } from "@/components/product/icon-card-header"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"
import { groupByConnection } from "../portfolio-summary"
import type { Portfolio } from "../types"

import { ConnectionGroup } from "./connection-group"

const copy = brokerageContent.portfolio

/** The section the top-of-page alerts link to. */
export const ACCOUNTS_SECTION_ID = "accounts"

/** Every brokerage and its accounts, with a way to add one more. */
export function AccountsCard({
  portfolio,
  syncing,
}: {
  portfolio: Portfolio
  syncing: boolean
}) {
  return (
    <section
      id={ACCOUNTS_SECTION_ID}
      aria-labelledby="accounts-title"
      // Clears the sticky app bar when the alert's link scrolls here.
      className="scroll-mt-20"
    >
      <Card className="gap-4 pb-0">
        <IconCardHeader
          icon={WalletIcon}
          title={copy.accounts.title}
          titleId="accounts-title"
          description={copy.accounts.description}
          action={
            <Link
              href={routes.connectBrokerage}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <PlusIcon aria-hidden />
              {copy.connectAnother}
            </Link>
          }
        />
        <div className="divide-y border-t">
          {groupByConnection(portfolio).map(({ connection, accounts }) => (
            <ConnectionGroup
              key={connection.id}
              connection={connection}
              accounts={accounts}
              syncing={syncing}
            />
          ))}
        </div>
      </Card>
    </section>
  )
}
