"use client"

import { ClockIcon, Loader2Icon } from "lucide-react"
import { useRouter } from "next/navigation"

import { Notice } from "@/components/product/notice"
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
    <Notice
      role="status"
      tone="learn"
      icon={timedOut ? ClockIcon : Loader2Icon}
      busy={!timedOut}
      title={timedOut ? copy.slowTitle : copy.loadingTitle}
      action={
        timedOut && (
          <Button variant="outline" size="sm" onClick={() => router.refresh()}>
            {copy.refresh}
          </Button>
        )
      }
    >
      {timedOut ? copy.slowDescription : copy.loadingDescription}
    </Notice>
  )
}
