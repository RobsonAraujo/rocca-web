"use client"

import { Loader2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useActionState, useState } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import {
  disconnectBrokerageAction,
  startBrokerageConnectionAction,
} from "../actions"
import { CONNECT_FIELDS, DISCONNECT_FIELDS } from "../constants"
import { brokerageContent } from "../content"
import { useRefreshOnEvents } from "../hooks/use-refresh-on-events"
import { initialConnectFormState, initialDisconnectFormState } from "../types"

const copy = brokerageContent.connection

/**
 * Reconnect (for a broken connection) and Disconnect (after a confirmation).
 * Both send only the connection id; the server checks it's the user's.
 */
export function ConnectionActions({
  connectionId,
  brokerageName,
  disabled,
}: {
  connectionId: string
  brokerageName: string
  disabled: boolean
}) {
  const [reconnectState, reconnect, reconnecting] = useActionState(
    startBrokerageConnectionAction,
    initialConnectFormState,
  )
  const [disconnectState, disconnect, disconnecting] = useActionState(
    disconnectBrokerageAction,
    initialDisconnectFormState,
  )
  const [confirming, setConfirming] = useState(false)
  const router = useRouter()
  const disconnected = disconnectState.status === "disconnected"
  // SnapTrade deletes in the background: wait for its CONNECTION_DELETED.
  const { timedOut } = useRefreshOnEvents({
    active: disconnected,
    since: disconnected ? disconnectState.since : null,
  })

  if (disconnected) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-2 sm:items-end"
      >
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          {!timedOut && (
            <Loader2Icon className="size-4 animate-spin" aria-hidden />
          )}
          {timedOut ? copy.disconnectSlow : copy.disconnected}
        </p>
        {timedOut && (
          <Button variant="outline" size="sm" onClick={() => router.refresh()}>
            {copy.refresh}
          </Button>
        )}
      </div>
    )
  }

  const error =
    (reconnectState.status === "error" && reconnectState.message) ||
    (disconnectState.status === "error" && disconnectState.message) ||
    null

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex flex-wrap gap-2">
        {disabled && (
          <form action={reconnect}>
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
              {reconnecting && (
                <Loader2Icon className="animate-spin" aria-hidden />
              )}
              {reconnecting ? copy.reconnectPending : copy.reconnect}
            </Button>
          </form>
        )}

        <AlertDialog open={confirming} onOpenChange={setConfirming}>
          <AlertDialogTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                disabled={disconnecting}
                aria-label={copy.disconnectLabel(brokerageName)}
              />
            }
          >
            {disconnecting && (
              <Loader2Icon className="animate-spin" aria-hidden />
            )}
            {disconnecting ? copy.disconnectPending : copy.disconnect}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {copy.confirm.title(brokerageName)}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {copy.confirm.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {/* Closing on submit; the trigger shows progress meanwhile. */}
            <form action={disconnect} onSubmit={() => setConfirming(false)}>
              <input
                type="hidden"
                name={DISCONNECT_FIELDS.connectionId}
                value={connectionId}
              />
              <AlertDialogFooter>
                <AlertDialogCancel>{copy.confirm.cancel}</AlertDialogCancel>
                <Button type="submit" variant="destructive">
                  {copy.confirm.confirm}
                </Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
