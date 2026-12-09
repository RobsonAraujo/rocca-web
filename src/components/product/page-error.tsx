"use client"

import { CircleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { IconTile } from "./tone"

/**
 * What an error boundary shows in place of a page: a calm card that says
 * what happened and offers one retry. Details stay in the server log.
 */
export function PageError({
  title,
  description,
  retryLabel,
  onRetry,
}: {
  title: string
  description: string
  retryLabel: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="grid max-w-xl animate-rise justify-items-start gap-4 rounded-xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8"
    >
      <IconTile icon={CircleAlertIcon} tone="attention" size="md" />
      <h1 className="text-title">{title}</h1>
      <p className="text-base text-pretty text-muted-foreground">
        {description}
      </p>
      <Button size="lg" className="h-12 px-6" onClick={() => onRetry()}>
        {retryLabel}
      </Button>
    </div>
  )
}
