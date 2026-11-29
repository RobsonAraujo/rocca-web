"use client"

import { CircleAlertIcon, RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { IconTile } from "./tone"

/**
 * What an error boundary shows: a calm sentence and a way to try again. The
 * title is the page's h1, since the boundary replaces the page. Details stay
 * in the server log, never here.
 */
export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
  className,
}: {
  title: string
  description: string
  retryLabel: string
  onRetry: () => void
  className?: string
}) {
  return (
    <Card
      role="alert"
      className={cn(
        "mx-auto w-full max-w-lg text-center [--card-spacing:--spacing(8)]",
        className,
      )}
    >
      <CardHeader className="justify-items-center gap-3">
        <IconTile icon={CircleAlertIcon} tone="attention" size="md" />
        <CardTitle>
          <h1>{title}</h1>
        </CardTitle>
        <CardDescription className="max-w-sm text-pretty">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Button onClick={() => onRetry()}>
          <RotateCwIcon aria-hidden />
          {retryLabel}
        </Button>
      </CardContent>
    </Card>
  )
}
