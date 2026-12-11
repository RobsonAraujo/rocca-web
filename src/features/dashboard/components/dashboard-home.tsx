import { GhostWaffle } from "@/components/product/waffle-chart"
import { Skeleton } from "@/components/ui/skeleton"

import { dashboardContent as copy } from "../content"
import { firstName } from "../first-name"

/**
 * The signed-in home, in one column: a short greeting and what Rocca is,
 * then `guide` (the path and today's check-up) and the portfolio
 * (`children`). Real data only: nothing here is simulated.
 */
export function DashboardHome({
  name,
  guide,
  children,
}: {
  name: string | null
  guide?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="grid gap-12">
      <header className="grid animate-rise gap-1">
        <h1 className="text-section">{copy.greeting(firstName(name))}</h1>
        <p className="text-sm text-muted-foreground">{copy.tagline}</p>
      </header>
      {guide}
      <div className="grid min-w-0 content-start gap-12">{children}</div>
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="grid gap-12" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <div className="grid gap-2">
        <Skeleton className="h-8 w-52 max-w-full" />
        <Skeleton className="h-4 w-60 max-w-full" />
      </div>
      <Skeleton className="h-8 w-full max-w-xl" />
      <div className="grid gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-14 w-72 max-w-full" />
        <Skeleton className="h-4 w-48" />
      </div>
      <GhostWaffle className="animate-pulse" />
    </div>
  )
}
