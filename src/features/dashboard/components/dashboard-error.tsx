"use client"

import { ErrorState } from "@/components/product/error-state"

import { dashboardContent as copy } from "../content"

/** Shown by the dashboard's error boundary. Details stay in the server log. */
export function DashboardError({ retry }: { retry: () => void }) {
  return (
    <ErrorState
      title={copy.error.title}
      description={copy.error.description}
      retryLabel={copy.error.retry}
      onRetry={retry}
    />
  )
}
