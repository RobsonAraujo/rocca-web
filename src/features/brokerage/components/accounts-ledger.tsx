import { PlusIcon, WalletIcon } from "lucide-react"
import Link from "next/link"

import { IconCardHeader } from "@/components/product/icon-card-header"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"
import { groupByConnection } from "../portfolio-summary"
import type { Portfolio } from "../types"

import { ConnectionGroup } from "./connection-group"

const copy = brokerageContent.portfolio

/** Every brokerage and its accounts, with a way to add one more at the end. */
export function AccountsCard({
  portfolio,
  syncing,
}: {
  portfolio: Portfolio
  syncing: boolean
}) {
  return (
    <section aria-labelledby="accounts-title">
      <Card>
        <IconCardHeader
          icon={WalletIcon}
          title={copy.accounts.title}
          titleId="accounts-title"
          description={copy.accounts.description}
        />
        <CardContent className="grid gap-8">
          {groupByConnection(portfolio).map(({ connection, accounts }) => (
            <ConnectionGroup
              key={connection.id}
              connection={connection}
              accounts={accounts}
              syncing={syncing}
            />
          ))}
        </CardContent>
        <CardFooter className="p-2">
          <Link
            href={routes.connectBrokerage}
            className={buttonVariants({
              variant: "ghost",
              className: "w-full justify-start text-brand hover:text-brand",
            })}
          >
            <PlusIcon aria-hidden />
            {copy.connectAnother}
          </Link>
        </CardFooter>
      </Card>
    </section>
  )
}
