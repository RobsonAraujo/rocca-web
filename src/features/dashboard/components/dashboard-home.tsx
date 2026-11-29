import { Skeleton } from "@/components/ui/skeleton"

import { dashboardContent as copy } from "../content"

/**
 * The signed-in home: the greeting, then whatever sections the page passes
 * in (the portfolio today). Real data only: nothing here is simulated.
 */
export function DashboardHome({
  name,
  children,
}: {
  name: string | null
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {copy.greeting(name)}
        </h1>
        <p className="mt-1 text-muted-foreground">{copy.description}</p>
      </header>
      {children}
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-40 rounded-xl" />
    </div>
  )
}
