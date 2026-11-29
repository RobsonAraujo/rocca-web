import { LockIcon } from "lucide-react"

import { brokerageContent } from "../content"
import { consolidateHoldings } from "../holdings"
import type { Portfolio } from "../types"

import { AccountsCard } from "./accounts-card"
import { AllocationCard } from "./allocation-card"
import { ConnectionAlerts } from "./connection-alerts"
import { HoldingsCard } from "./holdings-card"
import { portfolioGrid, portfolioRail } from "./portfolio-layout"
import { PortfolioSync } from "./portfolio-sync"
import { PortfolioTotal } from "./portfolio-total"

const copy = brokerageContent.portfolio

/**
 * The user's real portfolio, one question at a time: how much (the total),
 * where it is (by type), what's in it (holdings), then each brokerage and
 * its accounts. `aside` is what the page adds to the rail (e.g. the agent's
 * card), under the allocation on wide screens. Anything that needs the
 * user (a broken connection) or is still on its way (a sync) comes first.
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
  const holdings = consolidateHoldings(portfolio)

  return (
    <section
      aria-label={copy.title}
      className="grid animate-in grid-cols-1 gap-4 duration-300 ease-out fade-in-0 slide-in-from-bottom-1 sm:gap-6"
    >
      <ConnectionAlerts portfolio={portfolio} />
      {syncing && (
        <PortfolioSync key={eventsVersion ?? "none"} since={eventsVersion} />
      )}

      <div className={portfolioGrid}>
        <PortfolioTotal portfolio={portfolio} />
        <div className={portfolioRail}>
          <AllocationCard portfolio={portfolio} />
          {aside}
        </div>
        {portfolio.accounts.length > 0 && (
          <HoldingsCard holdings={holdings} syncing={syncing} />
        )}
        <AccountsCard portfolio={portfolio} syncing={syncing} />
      </div>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <LockIcon aria-hidden className="mt-px size-3.5 shrink-0 text-brand" />
        {copy.liveNote}
      </p>
    </section>
  )
}
