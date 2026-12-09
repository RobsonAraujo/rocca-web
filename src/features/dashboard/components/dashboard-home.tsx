import { GhostStrata } from "@/components/product/strata-bar"
import { Skeleton } from "@/components/ui/skeleton"

import { dashboardContent as copy } from "../content"

/**
 * The signed-in home, portfolio first: a serif greeting, then whatever
 * sections the page passes in, with `aside` (Ask Rocca) in a sticky column
 * on wide screens and after the portfolio on phones. Real data only:
 * nothing here is simulated.
 */
export function DashboardHome({
  name,
  aside,
  children,
}: {
  name: string | null
  aside?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-14 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="grid min-w-0 content-start gap-12">
        <h1 className="animate-rise font-display text-title">
          {copy.greeting(name)}
        </h1>
        {children}
      </div>
      {aside && (
        <div className="min-w-0 lg:sticky lg:top-20 lg:self-start">{aside}</div>
      )}
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div
      className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-14 xl:grid-cols-[minmax(0,1fr)_24rem]"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading your dashboard…</span>
      <div className="grid content-start gap-12">
        <Skeleton className="h-11 w-64 max-w-full" />
        <div className="grid gap-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-16 w-72 max-w-full" />
          <Skeleton className="h-5 w-48" />
        </div>
        <GhostStrata className="animate-pulse" />
      </div>
      <div className="grid content-start gap-5 rounded-xl bg-forest p-6">
        <Skeleton className="h-4 w-28 bg-forest-foreground/10" />
        <Skeleton className="h-16 w-full bg-forest-foreground/10" />
        <Skeleton className="h-28 w-full bg-forest-foreground/10" />
        <Skeleton className="h-40 w-full bg-forest-foreground/10" />
      </div>
    </div>
  )
}
