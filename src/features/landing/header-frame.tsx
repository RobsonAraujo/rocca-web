"use client"

import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

/** How far the page scrolls before the header gets its own bar. */
const SOLID_AFTER_PX = 16

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

const isScrolled = () => window.scrollY > SOLID_AFTER_PX

/**
 * The landing header's frame. At the top of the page it has no surface of
 * its own and sits on the Night hero; once the page scrolls it sets
 * `data-solid`, and the header (and anything styled with
 * `group-data-solid/header:`) switches to its light bar. The server renders
 * the see-through state; the contents stay server components.
 */
export function HeaderFrame({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const solid = useSyncExternalStore(subscribe, isScrolled, () => false)

  return (
    <header
      data-solid={solid || undefined}
      className={cn("group/header", className)}
    >
      {children}
    </header>
  )
}
