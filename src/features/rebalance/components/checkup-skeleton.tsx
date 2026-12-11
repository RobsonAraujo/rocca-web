import { SectionHeading } from "@/components/product/section-heading"
import { Skeleton } from "@/components/ui/skeleton"

import { checkupContent as copy } from "../content"

/** While the check-up runs on the server: says so, in the card's shape. */
export function CheckupSkeleton() {
  return (
    <section aria-busy="true" aria-live="polite" className="grid gap-5">
      <SectionHeading eyebrow={copy.title} title={copy.checking} />
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid content-start gap-5">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-start gap-3">
              <Skeleton className="size-9 rounded-[0.625rem]" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-5 w-48 max-w-full" />
                <Skeleton className="h-2 w-[min(18rem,80%)]" />
                <Skeleton className="h-2 w-[min(10rem,50%)]" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    </section>
  )
}
