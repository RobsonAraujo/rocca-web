"use client"

import { useCallback, useSyncExternalStore } from "react"

/**
 * Whether a media query matches, kept in sync as the window changes. The
 * server (and a browser without matchMedia) reports false, so render the
 * phone layout first and let wider screens switch after hydration.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== "function") return () => {}
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () =>
      typeof window.matchMedia === "function" &&
      window.matchMedia(query).matches,
    () => false,
  )
}
