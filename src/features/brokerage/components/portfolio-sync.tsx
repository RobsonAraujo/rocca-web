"use client"

import { ClockIcon, Loader2Icon } from "lucide-react"
import { useRouter } from "next/navigation"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

import { brokerageContent } from "../content"
import { useRefreshOnEvents } from "../hooks/use-refresh-on-events"

const copy = brokerageContent.portfolio.sync

/**
 * Shown while SnapTrade is still sending a new connection's accounts or
 * positions. Refreshes the page as their webhooks arrive; render it with
 * `key={since}` so a newer render starts a fresh wait.
 */
export function PortfolioSync({ since }: { since: string | null }) {
  const router = useRouter()
  const { timedOut } = useRefreshOnEvents({ active: true, since })

  return (
    <Alert role="status">
      {timedOut ? (
        <ClockIcon aria-hidden />
      ) : (
        <Loader2Icon className="animate-spin" aria-hidden />
      )}
      <AlertTitle>{timedOut ? copy.slowTitle : copy.loadingTitle}</AlertTitle>
      <AlertDescription className="space-y-3">
        <p>{timedOut ? copy.slowDescription : copy.loadingDescription}</p>
        {timedOut && (
          <Button variant="outline" size="sm" onClick={() => router.refresh()}>
            {copy.refresh}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}
