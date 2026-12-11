import { Skeleton } from "@/components/ui/skeleton"

/** The shape of a proposal while it's computed: verdict, metrics, rows. */
export function ProposalSkeleton() {
  return (
    <div aria-hidden className="grid gap-10">
      <div className="grid gap-2">
        <Skeleton className="h-8 w-[min(32rem,100%)]" />
        <Skeleton className="h-4 w-60" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-16" />
        ))}
      </div>
      <div className="grid gap-3">
        {[0, 1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-8" />
        ))}
      </div>
    </div>
  )
}
