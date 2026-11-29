"use client"

import { Loader2Icon } from "lucide-react"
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

  // SnapTrade deletes asynchronously: the connection can stay listed briefly.
  if (disconnectState.status === "disconnected") {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {copy.disconnected}
      </p>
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
