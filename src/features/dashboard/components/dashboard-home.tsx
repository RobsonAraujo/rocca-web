import { Skeleton } from "@/components/ui/skeleton"

import { dashboardContent as copy } from "../content"

/**
 * The signed-in home: a one-line greeting, then whatever sections the page
 * passes in (Ask Rocca, then the portfolio). The greeting stays small so
 * the chat empty state can own the first viewport. Real data only: nothing
 * here is simulated.
 */
export function DashboardHome({
  name,
  children,
}: {
  name: string | null
  children?: React.ReactNode
}) {
  return (
    <div className="grid gap-10 sm:gap-12">
      <h1 className="text-lg font-medium">{copy.greeting(name)}</h1>
      {children}
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="grid gap-10 sm:gap-12" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <Skeleton className="h-7 w-48" />
      <div className="border-b border-border pb-10 sm:pb-12">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="size-12 rounded-full" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-9 w-80 max-w-full" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
          <div className="flex items-start gap-3">
            <Skeleton className="size-7 shrink-0 rounded-full" />
            <Skeleton className="h-12 w-full max-w-md" />
          </div>
          <Skeleton className="mt-2 h-28 w-full rounded-3xl" />
          <div className="grid w-full gap-2 sm:grid-cols-2">
            <Skeleton className="h-12 rounded-2xl" />
            <Skeleton className="h-12 rounded-2xl" />
          </div>
        </div>
      </div>
      <div className="grid gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-14 w-64 max-w-full" />
      </div>
    </div>
  )
}
