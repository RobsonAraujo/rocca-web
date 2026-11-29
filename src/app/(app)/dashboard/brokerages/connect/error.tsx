"use client"

import { BrokeragePageError } from "@/features/brokerage"

export default function ConnectBrokerageErrorBoundary({
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return <BrokeragePageError retry={retry} />
}
