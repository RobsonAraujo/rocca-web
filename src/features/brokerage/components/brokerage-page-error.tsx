"use client"

import { Button } from "@/components/ui/button"

import { brokerageContent } from "../content"

const copy = brokerageContent.pageError

/** Shown by the brokerage pages' error boundary. Details stay in the server log. */
export function BrokeragePageError({ retry }: { retry: () => void }) {
  return (
    <div
      role="alert"
      className="grid max-w-xl gap-4 border-t border-foreground pt-6"
    >
      <h1 className="font-display text-title">{copy.title}</h1>
      <p className="text-base text-muted-foreground">{copy.description}</p>
      <div>
        <Button size="lg" className="h-12 px-6" onClick={() => retry()}>
          {copy.retry}
        </Button>
      </div>
    </div>
  )
}
