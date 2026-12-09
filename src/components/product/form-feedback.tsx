"use client"

import { CircleAlertIcon, CircleCheckIcon, Loader2Icon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A message about the whole form: an error, or a success notice. */
export function FormMessage({
  tone,
  children,
}: {
  tone: "error" | "success"
  children?: React.ReactNode
}) {
  if (!children) return null
  const isError = tone === "error"
  return (
    <Alert
      variant={isError ? "destructive" : "default"}
      // Errors interrupt; a success notice is announced politely.
      role={isError ? "alert" : "status"}
    >
      {isError ? (
        <CircleAlertIcon aria-hidden />
      ) : (
        <CircleCheckIcon aria-hidden />
      )}
      <AlertDescription className={cn(!isError && "text-foreground")}>
        {children}
      </AlertDescription>
    </Alert>
  )
}

/** A form's submit button that shows a spinner while the action runs. */
export function SubmitButton({
  pending,
  label,
  pendingLabel,
  className,
}: {
  pending: boolean
  label: string
  pendingLabel: string
  className?: string
}) {
  return (
    <Button
      type="submit"
      disabled={pending}
      className={cn(
        "h-12 w-full press rounded-full text-sm font-semibold",
        className,
      )}
    >
      {pending && <Loader2Icon className="animate-spin" aria-hidden />}
      {pending ? pendingLabel : label}
    </Button>
  )
}
