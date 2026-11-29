"use client"

import { ErrorState } from "@/components/product/error-state"

import { brokerageContent } from "../content"

const copy = brokerageContent.pageError

/** Shown by the brokerage pages' error boundary. Details stay in the server log. */
export function BrokeragePageError({ retry }: { retry: () => void }) {
  return (
    <ErrorState
      title={copy.title}
      description={copy.description}
      retryLabel={copy.retry}
      onRetry={retry}
    />
  )
}
