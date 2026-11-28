"use client"

import { useSyncExternalStore } from "react"

import { isAuthErrorKey } from "../form-state"
import type { AuthErrorKey } from "../types"

// The query string doesn't change while an auth page is open.
const subscribe = () => () => {}

/**
 * `?next=` and `?error=` read in the browser, so the auth pages stay static
 * (no searchParams on the server). `next` is passed back to the server as-is
 * and checked there; `error` is only shown when it's a known key.
 */
export function useAuthSearchParams(): {
  next: string
  error: AuthErrorKey | null
} {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  )
  const params = new URLSearchParams(search)
  const error = params.get("error")
  return {
    next: params.get("next") ?? "",
    error: isAuthErrorKey(error) ? error : null,
  }
}
