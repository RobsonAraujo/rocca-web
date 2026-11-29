import { Skeleton } from "@/components/ui/skeleton"

import { dashboardContent as copy } from "../content"

/**
 * The signed-in home: a one-line greeting, then whatever sections the page
 * passes in (the portfolio today). The greeting stays small on purpose: the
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
    <div className="grid gap-6 sm:gap-8">
      <h1 className="text-lg font-medium">{copy.greeting(name)}</h1>
      {children}
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="grid gap-6 sm:gap-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <Skeleton className="h-7 w-48" />
      <div className="grid gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-14 w-64 max-w-full" />
      </div>
      <Skeleton className="h-56 rounded-2xl" />
    </div>
  )
}
