"use client"

import { EllipsisIcon, Loader2Icon, UnplugIcon } from "lucide-react"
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
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { disconnectBrokerageAction } from "../actions"
import { DISCONNECT_FIELDS } from "../constants"
import { brokerageContent } from "../content"
import { useRefreshOnEvents } from "../hooks/use-refresh-on-events"
import { initialDisconnectFormState } from "../types"

const copy = brokerageContent.connection

/**
 * The "⋯" menu for a brokerage: Disconnect, after a confirmation. Sends only
 * the connection id; the server checks it's the user's. SnapTrade deletes in
 * the background, so afterwards this waits for its CONNECTION_DELETED.
 */
export function ConnectionMenu({
  connectionId,
  brokerageName,
}: {
  connectionId: string
  brokerageName: string
}) {
  const [state, disconnect, disconnecting] = useActionState(
    disconnectBrokerageAction,
    initialDisconnectFormState,
  )
  const [confirming, setConfirming] = useState(false)
  const router = useRouter()
  const disconnected = state.status === "disconnected"
  const { timedOut } = useRefreshOnEvents({
    active: disconnected,
    since: disconnected ? state.since : null,
  })

  if (disconnected) {
    return (
      <div role="status" className="flex flex-col items-end gap-2 text-right">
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

  return (
    <div className="flex flex-col items-end gap-1">
      {disconnecting ? (
        <p className="flex h-10 items-center gap-2 text-sm text-muted-foreground">
          <Loader2Icon className="size-4 animate-spin" aria-hidden />
          {copy.disconnectPending}
        </p>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={copy.manageLabel(brokerageName)}
              />
            }
          >
            <EllipsisIcon aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem
              variant="destructive"
              className="min-h-10 px-2.5"
              onClick={() => setConfirming(true)}
            >
              <UnplugIcon aria-hidden />
              {copy.disconnect}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {copy.confirm.title(brokerageName)}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {copy.confirm.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {/* Closing on submit; the menu's place shows progress meanwhile. */}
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

      {state.status === "error" && (
        <p
          role="alert"
          className="max-w-64 text-right text-sm text-destructive"
        >
          {state.message}
        </p>
      )}
    </div>
  )
}
