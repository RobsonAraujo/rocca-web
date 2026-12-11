"use client"

import { DashboardError } from "@/features/dashboard"

export default function PlanErrorBoundary({
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return <DashboardError retry={retry} />
}
