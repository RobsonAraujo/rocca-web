import { LockIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"
import type { Portfolio } from "../types"

import { AccountsLedger } from "./accounts-ledger"
import { AllocationStrata } from "./allocation-strata"
import { PortfolioSync } from "./portfolio-sync"
import { PortfolioTotal } from "./portfolio-total"

const copy = brokerageContent.portfolio

/**
 * The user's real portfolio, one question at a time: how much (the total),
 * where it is (the strata by type), then each brokerage and its accounts
 * as a ledger. `aside` is a column the page can fill beside the money on
 * wide screens. While SnapTrade is still syncing, a notice waits for its
 * webhooks.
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
        "grid gap-12 lg:gap-x-12",
        aside && "lg:grid-cols-[minmax(0,1fr)_20rem]",
      )}
    >
      <PortfolioTotal portfolio={portfolio} />

      {aside && (
        <div className="grid content-start gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {aside}
        </div>
      )}

      <div className="grid min-w-0 content-start gap-14">
        {syncing && (
          <PortfolioSync key={eventsVersion ?? "none"} since={eventsVersion} />
        )}
        <AllocationStrata portfolio={portfolio} />
        <AccountsLedger portfolio={portfolio} syncing={syncing} />
        <p className="-mt-8 flex items-start gap-2 text-sm text-muted-foreground">
          <LockIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
          {copy.liveNote}
        </p>
      </div>
    </section>
  )
}
