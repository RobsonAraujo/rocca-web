"use client"

import { useSyncExternalStore } from "react"

// The time zone doesn't change while the page is open.
const subscribe = () => () => {}

const inUtc = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
})
const inViewerZone = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
})

/**
 * A UTC timestamp shown in the viewer's time zone. The server doesn't know
 * it, so the first render says UTC and the browser swaps in local time.
 */
export function LocalTime({ iso }: { iso: string }) {
  const date = new Date(iso)
  const text = useSyncExternalStore(
    subscribe,
    () => inViewerZone.format(date),
    () => `${inUtc.format(date)} UTC`,
  )
  return <time dateTime={iso}>{text}</time>
}
