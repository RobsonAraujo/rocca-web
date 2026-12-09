"use client"

import { PageError } from "@/components/product/page-error"

import { dashboardContent as copy } from "../content"

/** Shown by the dashboard's error boundary. Details stay in the server log. */
export function DashboardError({ retry }: { retry: () => void }) {
  return (
    <PageError
      title={copy.error.title}
      description={copy.error.description}
      retryLabel={copy.error.retry}
      onRetry={retry}
    />
  )
}
