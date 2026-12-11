"use client"

import { DashboardError } from "@/features/dashboard"

export default function RebalanceErrorBoundary({
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return <DashboardError retry={retry} />
}
