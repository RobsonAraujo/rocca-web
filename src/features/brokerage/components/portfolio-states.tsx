import { CircleAlertIcon, LinkIcon } from "lucide-react"
import Link from "next/link"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"

import { PortfolioSync } from "./portfolio-sync"

/**
 * No brokerage yet: the way in. Right after connecting, SnapTrade may not
 * list the new connection yet, so `waitingFor` shows the sync banner instead.
 */
export function PortfolioEmpty({
  waitingFor = null,
}: {
  waitingFor?: { since: string | null } | null
}) {
  if (waitingFor) {
    return (
      <PortfolioSync
        key={waitingFor.since ?? "none"}
        since={waitingFor.since}
      />
    )
  }

  const copy = brokerageContent.empty
  return (
    <section aria-labelledby="portfolio-empty-title">
      <Card className="[--card-spacing:--spacing(8)]">
        <CardHeader className="justify-items-center text-center">
          <LinkIcon className="mb-2 size-6 text-muted-foreground" aria-hidden />
          <CardTitle>
            <h2 id="portfolio-empty-title">{copy.title}</h2>
          </CardTitle>
          <CardDescription className="max-w-md">
            {copy.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Link href={routes.connectBrokerage} className={buttonVariants()}>
            {copy.cta}
          </Link>
        </CardContent>
      </Card>
    </section>
  )
}

/** Brokerage connections are off (no SnapTrade keys in this environment). */
export function PortfolioUnavailable() {
  return (
    <PortfolioNotice
      title={brokerageContent.unavailable.title}
      description={brokerageContent.unavailable.description}
    />
  )
}

/** The provider didn't answer. Details are in the server log. */
export function PortfolioLoadError() {
  return (
    <PortfolioNotice
      title={brokerageContent.loadError.title}
      description={brokerageContent.loadError.description}
      alert
    />
  )
}

function PortfolioNotice({
  title,
  description,
  alert = false,
}: {
  title: string
  description: string
  alert?: boolean
}) {
  return (
    <Alert role={alert ? "alert" : undefined}>
      <CircleAlertIcon aria-hidden />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{description}</AlertDescription>
    </Alert>
  )
}

export function PortfolioSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your portfolio…</span>
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-48" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )
}
