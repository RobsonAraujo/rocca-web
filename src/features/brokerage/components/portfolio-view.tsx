import { LockIcon } from "lucide-react"
import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"
import { totalScope } from "../portfolio-summary"
import type { Portfolio } from "../types"

import { AccountsLedger } from "./accounts-ledger"
import { AllocationBreakdown } from "./allocation-breakdown"
import { PortfolioSync } from "./portfolio-sync"
import { PortfolioTotal } from "./portfolio-total"
import { TopHoldings } from "./top-holdings"

const copy = brokerageContent.portfolio

/** Entrance order for the sections, 60ms apart (see `animate-rise`). */
const rise = (index: number) => ({ "--i": index }) as CSSProperties

/**
 * The user's real portfolio as a ledger, one question per ruled section:
 * how much (the total), where it is (by type), what they own most (by
 * holding), then each brokerage and its accounts. With only paper accounts
 * every figure adds up the paper money instead, labeled as such (see
 * TotalScope). `aside` is a column the page can fill beside the money on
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
  const scope = totalScope(portfolio)

  return (
    <section
      aria-label={copy.title}
      className={cn(
        "grid gap-12 lg:gap-x-12",
        aside && "lg:grid-cols-[minmax(0,1fr)_20rem]",
      )}
    >
      <PortfolioTotal portfolio={portfolio} scope={scope} style={rise(1)} />

      {aside && (
        <div className="grid content-start gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {aside}
        </div>
      )}

      <div className="grid min-w-0 content-start gap-14">
        {syncing && (
          <PortfolioSync key={eventsVersion ?? "none"} since={eventsVersion} />
        )}
        <AllocationBreakdown
          portfolio={portfolio}
          scope={scope}
          style={rise(2)}
        />
        <TopHoldings portfolio={portfolio} scope={scope} style={rise(3)} />
        <AccountsLedger portfolio={portfolio} scope={scope} syncing={syncing} />
        <p className="-mt-8 flex items-start gap-2 text-sm text-muted-foreground">
          <LockIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
          {copy.liveNote}
        </p>
      </div>
    </section>
  )
}
