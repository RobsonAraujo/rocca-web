"use client"

import { autonomy, status } from "../data"
import { useDemo } from "../demo-state"

/**
 * Current autonomy mode, at a glance: a mono label beside a Forest dot, like
 * the app's mode status. It follows the simulated mode, so switching it on
 * the dial updates the page header too.
 */
export function ModePill() {
  const { mode } = useDemo()
  const level = autonomy.levels.find((item) => item.id === mode)
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full border border-border bg-card pr-3 pl-2 font-mono text-eyebrow uppercase">
      <span
        aria-hidden
        className="grid size-4 place-items-center rounded-full bg-forest"
      >
        <span className="size-1.5 rounded-full bg-lichen" />
      </span>
      {`${status.mode}: ${level?.label}`}
    </span>
  )
}
