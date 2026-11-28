import { LinkIcon } from "lucide-react"

import { dashboardContent as copy } from "../content"

/** The signed-in home. Real data only: nothing here is simulated. */
export function DashboardHome({ name }: { name: string | null }) {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {copy.greeting(name)}
        </h1>
        <p className="mt-1 text-muted-foreground">{copy.description}</p>
      </header>

      <section
        aria-labelledby="dashboard-empty-title"
        className="rounded-2xl border border-dashed border-border bg-card p-8 text-center"
      >
        <LinkIcon
          className="mx-auto size-6 text-muted-foreground"
          aria-hidden
        />
        <h2 id="dashboard-empty-title" className="mt-3 font-medium">
          {copy.emptyState.title}
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          {copy.emptyState.description}
        </p>
      </section>
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <div className="space-y-2">
        <div className="h-8 w-64 animate-pulse rounded-md bg-muted" />
        <div className="h-5 w-96 max-w-full animate-pulse rounded-md bg-muted" />
      </div>
      <div className="h-40 animate-pulse rounded-2xl bg-muted" />
    </div>
  )
}
