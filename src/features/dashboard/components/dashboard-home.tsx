import { Skeleton } from "@/components/ui/skeleton"
import { PortfolioSkeleton } from "@/features/brokerage"

import { dashboardContent as copy } from "../content"

/**
 * The signed-in home: a short page header, then whatever sections the page
 * passes in (the portfolio today). The greeting stays modest on purpose: the
 * first big thing on screen is the money. Real data only: nothing here is
 * simulated.
 */
export function DashboardHome({
  name,
  children,
}: {
  name: string | null
  children?: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:gap-8">
      <header className="grid gap-1">
        <h1 className="text-card-title font-semibold">{copy.greeting(name)}</h1>
        <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
      </header>
      {children}
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="grid gap-6 sm:gap-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">{copy.loading}</span>
      <div className="grid gap-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-40" />
      </div>
      <PortfolioSkeleton />
    </div>
  )
}
