import { Skeleton } from "@/components/ui/skeleton"

export function RebalancePageSkeleton() {
  return (
    <div className="grid max-w-4xl gap-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="grid gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-4 w-[min(36rem,100%)]" />
      </div>
      <div className="grid gap-3 border-t border-foreground pt-4">
        <Skeleton className="h-11 w-96 max-w-full" />
        <Skeleton className="h-4 w-72" />
      </div>
    </div>
  )
}
