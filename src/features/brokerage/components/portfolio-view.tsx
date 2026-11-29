import { LockIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"
import type { Portfolio } from "../types"

import { AccountsCard } from "./accounts-card"
import { AllocationCard } from "./allocation-card"
import { PortfolioSync } from "./portfolio-sync"
import { PortfolioTotal } from "./portfolio-total"

const copy = brokerageContent.portfolio

/**
 * The user's real portfolio, one question at a time: how much (the total),
 * where it is (by type), then each brokerage and its accounts. `aside` is
 * a column the page fills (e.g. the agent's card): beside the total on wide
 * screens, right under it on a phone. While SnapTrade is still syncing, a
 * notice waits for its webhooks.
 */
export function PortfolioView({
  portfolio,
  syncing,
  eventsVersion,
  aside,
}: {
  portfolio: Portfolio
  syncing: boolean
  eventsVersion: string | null
  aside?: React.ReactNode
}) {
  return (
    <section
      aria-label={copy.title}
      className={cn(
        "grid gap-6 lg:gap-x-8 lg:gap-y-10",
        aside && "lg:grid-cols-[minmax(0,1fr)_20rem]",
      )}
    >
      <PortfolioTotal portfolio={portfolio} />

      {aside && (
        <div className="grid content-start gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {aside}
        </div>
      )}

      <div className="grid min-w-0 content-start gap-6">
        {syncing && (
          <PortfolioSync key={eventsVersion ?? "none"} since={eventsVersion} />
        )}
        <AllocationCard portfolio={portfolio} />
        <AccountsCard portfolio={portfolio} syncing={syncing} />
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <LockIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
          {copy.liveNote}
        </p>
      </div>
    </section>
  )
}
