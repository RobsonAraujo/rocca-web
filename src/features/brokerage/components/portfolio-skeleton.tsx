import { GhostWaffle } from "@/components/product/waffle-chart"
import { Skeleton } from "@/components/ui/skeleton"

/** The portfolio's ledger in outline while the brokerage answers. */
export function PortfolioSkeleton() {
  return (
    <div className="grid gap-12" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your portfolio…</span>
      <div className="grid gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-14 w-72 max-w-full" />
        <Skeleton className="h-4 w-48" />
        <div className="mt-5 grid grid-cols-3 border-y">
          {[0, 1, 2].map((cell) => (
            <div
              key={cell}
              className="grid gap-2 border-l py-3 pl-4 first:border-l-0 first:pl-0"
            >
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-14" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-6 border-t border-foreground pt-3">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-7 w-56 max-w-full" />
        <GhostWaffle className="animate-pulse" />
      </div>
      <div className="grid border-t border-foreground">
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex h-16 items-center gap-4 border-b px-2">
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  )
}
