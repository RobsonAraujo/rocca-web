"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { z } from "zod"

import { routes } from "@/config/routes"

import { EVENT_POLL } from "../constants"

const statusSchema = z.object({ version: z.string().nullable() })

/**
 * While `active`, asks our status route for new SnapTrade events (webhooks)
 * and refreshes the page whenever one arrives, so the server reads the
 * portfolio again. Also refreshes at the fallback times, in case webhooks
 * can't reach us, and gives up after `EVENT_POLL.timeoutMs`.
 *
 * `since` is the events version the page was rendered with. Remount the
 * component (e.g. `key={since}`) to start over with a newer one.
 */
export function useRefreshOnEvents({
  active,
  since,
}: {
  active: boolean
  since: string | null
}): { timedOut: boolean } {
  const router = useRouter()
  const [timedOut, setTimedOut] = useState(false)
  const seen = useRef(since)

  useEffect(() => {
    if (!active) return
    seen.current = since
    let stopped = false

    const poll = async () => {
      // A hidden tab doesn't need fresh data; it catches up when shown.
      if (stopped || document.visibilityState === "hidden") return
      const response = await fetch(routes.brokerageStatus, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }).catch(() => null)
      if (!response?.ok || stopped) return
      const parsed = statusSchema.safeParse(
        await response.json().catch(() => null),
      )
      if (!parsed.success || parsed.data.version === seen.current) return
      seen.current = parsed.data.version
      router.refresh()
    }

    const interval = setInterval(poll, EVENT_POLL.intervalMs)
    const fallbacks = EVENT_POLL.fallbackRefreshAtMs.map((delay) =>
      setTimeout(() => router.refresh(), delay),
    )
    const giveUp = setTimeout(() => {
      stopped = true
      clearInterval(interval)
      setTimedOut(true)
    }, EVENT_POLL.timeoutMs)

    return () => {
      stopped = true
      clearInterval(interval)
      clearTimeout(giveUp)
      fallbacks.forEach(clearTimeout)
    }
  }, [active, since, router])

  return { timedOut }
}
