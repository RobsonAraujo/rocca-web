import { GhostWaffle } from "@/components/product/waffle-chart"
import { Skeleton } from "@/components/ui/skeleton"

import { dashboardContent as copy } from "../content"
import { firstName } from "../first-name"

const columns =
  "grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-14 xl:grid-cols-[minmax(0,1fr)_24rem]"

/**
 * The signed-in home, portfolio first: a short greeting by first name, so
 * the total below is the largest thing on screen, then whatever sections
 * the page passes in, laid out flat as a ledger, with
 * `aside` (Ask Rocca) in a sticky column on wide screens and after the
 * portfolio on phones. Real data only: nothing here is simulated.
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
    <div className="grid gap-6 sm:gap-8">
      <h1 className="animate-rise text-section">
        {copy.greeting(firstName(name))}
      </h1>
      <div className={columns}>
        <div className="grid min-w-0 content-start gap-12">{children}</div>
        {aside && (
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            {aside}
          </div>
        )}
      </div>
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="grid gap-6 sm:gap-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <Skeleton className="h-8 w-52 max-w-full" />
      <div className={columns}>
        <div className="grid content-start gap-12">
          <div className="grid gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-14 w-72 max-w-full" />
            <Skeleton className="h-4 w-48" />
          </div>
          <GhostWaffle className="animate-pulse" />
        </div>
        <RoccaGuideSkeleton />
      </div>
    </div>
  )
}

/** The Ask Rocca card while it loads, on its own or inside the page's. */
export function RoccaGuideSkeleton() {
  return (
    <div
      className="grid content-start gap-4 rounded-xl bg-forest p-6"
      aria-busy="true"
    >
      <span className="sr-only">{copy.guide.loading}</span>
      <Skeleton className="h-8 w-32 bg-forest-foreground/10" />
      <Skeleton className="h-14 w-full bg-forest-foreground/10" />
      <Skeleton className="h-20 w-full bg-forest-foreground/10" />
      <Skeleton className="h-28 w-full bg-forest-foreground/10" />
    </div>
  )
}
