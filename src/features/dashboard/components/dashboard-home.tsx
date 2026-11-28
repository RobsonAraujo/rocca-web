import { LinkIcon } from "lucide-react"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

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

      <section aria-labelledby="dashboard-empty-title">
        <Card className="[--card-spacing:--spacing(8)]">
          <CardHeader className="justify-items-center text-center">
            <LinkIcon
              className="mb-2 size-6 text-muted-foreground"
              aria-hidden
            />
            <CardTitle>
              <h2 id="dashboard-empty-title">{copy.emptyState.title}</h2>
            </CardTitle>
            <CardDescription className="max-w-md">
              {copy.emptyState.description}
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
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
