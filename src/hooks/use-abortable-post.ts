"use client"

import { useCallback, useEffect, useRef } from "react"

export type PostOutcome =
  | { kind: "response"; status: number; body: unknown }
  /** `abort()` was called, a newer post replaced it, or the component left. */
  | { kind: "aborted" }
  /** No response: offline, or the connection dropped. */
  | { kind: "network" }

/**
 * JSON POSTs to our own route handlers that the user can stop waiting for.
 * One at a time: a new post aborts the previous one, and leaving the page
 * aborts whatever is in flight. Aborting only stops waiting here; the
 * server may still finish the work.
 */
export function useAbortablePost() {
  const current = useRef<AbortController | null>(null)

  useEffect(() => () => current.current?.abort(), [])

  const post = useCallback(
    async (url: string, body: unknown): Promise<PostOutcome> => {
      current.current?.abort()
      const controller = new AbortController()
      current.current = controller
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal,
        })
        const json: unknown = await response.json().catch(() => undefined)
        if (controller.signal.aborted) return { kind: "aborted" }
        return { kind: "response", status: response.status, body: json }
      } catch {
        return controller.signal.aborted
          ? { kind: "aborted" }
          : { kind: "network" }
      } finally {
        if (current.current === controller) current.current = null
      }
    },
    [],
  )

  const abort = useCallback(() => current.current?.abort(), [])

  return { post, abort }
}
