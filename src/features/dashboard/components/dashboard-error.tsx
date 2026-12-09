"use client"

import { Button } from "@/components/ui/button"

import { dashboardContent as copy } from "../content"

/** Shown by the dashboard's error boundary. Details stay in the server log. */
export function DashboardError({ retry }: { retry: () => void }) {
  return (
    <div
      role="alert"
      className="grid max-w-xl gap-4 border-t border-foreground pt-6"
    >
      <h1 className="font-display text-title">{copy.error.title}</h1>
      <p className="text-base text-muted-foreground">
        {copy.error.description}
      </p>
      <div>
        <Button size="lg" className="h-12 px-6" onClick={() => retry()}>
          {copy.error.retry}
        </Button>
      </div>
    </div>
  )
}
