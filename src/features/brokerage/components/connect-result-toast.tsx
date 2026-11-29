"use client"

import { useEffect } from "react"
import { toast } from "sonner"

import { CONNECT_RESULT_PARAM, isConnectResult } from "../callback"
import { brokerageContent } from "../content"

const copy = brokerageContent.toast

/**
 * Tells the user how the Connection Portal went (`?brokerage=` from the
 * callback), once, then drops the param so a reload doesn't repeat it. Read
 * in the browser, so the dashboard doesn't read searchParams on the server.
 */
export function ConnectResultToast() {
  useEffect(() => {
    const url = new URL(window.location.href)
    const result = url.searchParams.get(CONNECT_RESULT_PARAM)
    if (!isConnectResult(result)) return

    if (result === "connected") toast.success(copy.connected)
    else if (result === "failed") toast.error(copy.failed)
    else toast(copy.cancelled)

    url.searchParams.delete(CONNECT_RESULT_PARAM)
    window.history.replaceState(window.history.state, "", url)
  }, [])

  return null
}
