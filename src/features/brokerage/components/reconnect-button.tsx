"use client"

import { Loader2Icon } from "lucide-react"
import { useActionState } from "react"

import { Button } from "@/components/ui/button"

import { startBrokerageConnectionAction } from "../actions"
import { CONNECT_FIELDS } from "../constants"
import { brokerageContent } from "../content"
import { initialConnectFormState } from "../types"

const copy = brokerageContent.connection

/**
 * Reopens SnapTrade's portal for a broken connection. Sends only the
 * connection id; the server checks it's the user's.
 */
export function ReconnectButton({
  connectionId,
  brokerageName,
}: {
  connectionId: string
  brokerageName: string
}) {
  const [state, reconnect, reconnecting] = useActionState(
    startBrokerageConnectionAction,
    initialConnectFormState,
  )

  return (
    <form action={reconnect} className="flex flex-col gap-1 sm:items-end">
      <input
        type="hidden"
        name={CONNECT_FIELDS.reconnect}
        value={connectionId}
      />
      <Button
        type="submit"
        size="sm"
        disabled={reconnecting}
        aria-label={copy.reconnectLabel(brokerageName)}
      >
        {reconnecting && <Loader2Icon className="animate-spin" aria-hidden />}
        {reconnecting ? copy.reconnectPending : copy.reconnect}
      </Button>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
    </form>
  )
}
