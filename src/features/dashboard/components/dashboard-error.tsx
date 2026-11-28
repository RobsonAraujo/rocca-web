"use client"

import { Button } from "@/components/ui/button"

import { dashboardContent as copy } from "../content"

/** Shown by the dashboard's error boundary. Details stay in the server log. */
export function DashboardError({ retry }: { retry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-2xl bg-card p-8 text-center ring-1 ring-border"
    >
      <h1 className="text-lg font-semibold">{copy.error.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {copy.error.description}
      </p>
      <Button className="mt-4" onClick={() => retry()}>
        {copy.error.retry}
      </Button>
    </div>
  )
}
