import { GhostBar } from "@/components/product/segmented-bar"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

/** The portfolio's cards in outline while the brokerage answers. */
export function PortfolioSkeleton() {
  return (
    <div className="grid gap-4 sm:gap-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your portfolio…</span>
      <Card className="gap-6">
        <CardContent className="grid gap-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-14 w-72 max-w-full" />
          <Skeleton className="h-4 w-48" />
        </CardContent>
        <CardContent className="grid grid-cols-3 gap-2">
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
        </CardContent>
      </Card>
      <Card className="gap-5">
        <CardContent className="grid gap-5">
          <Skeleton className="h-6 w-48" />
          <GhostBar className="h-4 animate-pulse" />
        </CardContent>
      </Card>
      <Card className="gap-0 py-0">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex h-16 items-center gap-4 border-b px-5 last:border-b-0"
          >
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </Card>
    </div>
  )
}
