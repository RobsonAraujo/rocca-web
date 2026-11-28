"use client"

import { DashboardError } from "@/features/dashboard"

export default function DashboardErrorBoundary({
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return <DashboardError retry={retry} />
}
