import { CircleAlertIcon } from "lucide-react"
import Link from "next/link"

import { Notice } from "@/components/product/notice"
import { Button, buttonVariants } from "@/components/ui/button"
import { routes } from "@/config/routes"

import { rebalanceContent as copy } from "../content"
import { type ApiError, type FeedbackCode, formatWait } from "../feedback"

/** Codes where trying again later can work. */
const RETRYABLE = new Set<FeedbackCode>([
  "engine_unavailable",
  "brokerage_unavailable",
  "holdings_unavailable",
  "prices_missing",
  "ai_rate_limited",
  "ai_error",
  "timeout",
  "offline",
  "generic",
])

export function isRetryable(code: FeedbackCode): boolean {
  return RETRYABLE.has(code)
}

/** The message for a code, with the provider's wait when it gave one. */
export function feedbackText(error: ApiError): { title: string; body: string } {
  const { title, body } = copy.feedback[error.code]
  return error.retryAfterSeconds
    ? {
        title,
        body: `${body} ${copy.retryIn(formatWait(error.retryAfterSeconds))}`,
      }
    : { title, body }
}

/**
 * A failed request, told plainly with what to do next: try again, connect a
 * brokerage, or nothing when waiting is the only fix.
 */
export function FeedbackNotice({
  error,
  onRetry,
}: {
  error: ApiError
  onRetry?: () => void
}) {
  const { title, body } = feedbackText(error)
  let action: React.ReactNode = null
  if (error.code === "not_connected") {
    action = (
      <Link
        href={routes.connectBrokerage}
        className={buttonVariants({ size: "sm" })}
      >
        {copy.connect}
      </Link>
    )
  } else if (onRetry && isRetryable(error.code)) {
    action = (
      <Button size="sm" variant="outline" onClick={onRetry}>
        {copy.retry}
      </Button>
    )
  }

  return (
    <Notice
      tone="attention"
      icon={CircleAlertIcon}
      role="alert"
      title={title}
      action={action}
    >
      {body}
    </Notice>
  )
}
