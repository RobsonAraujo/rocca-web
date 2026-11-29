import {
  ArrowRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleIcon,
  LandmarkIcon,
  ShieldCheckIcon,
} from "lucide-react"
import Link from "next/link"

import { Notice } from "@/components/product/notice"
import { IconTile } from "@/components/product/tone"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { routes } from "@/config/routes"
import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"

import { PortfolioSync } from "./portfolio-sync"

/**
 * No brokerage yet: a welcome and the next step, instead of a page of zeros.
 * Right after connecting, SnapTrade may not list the new connection yet, so
 * `waitingFor` shows the sync notice instead.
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
  const steps = [
    { label: copy.steps.account, done: true },
    { label: copy.steps.connect, done: false },
    { label: copy.steps.ask, done: false, soon: true },
  ]

  return (
    <section
      aria-labelledby="portfolio-empty-title"
      className="mx-auto grid w-full max-w-xl gap-4"
    >
      <Card>
        <CardHeader className="gap-4">
          <IconTile icon={LandmarkIcon} tone="brand" size="lg" />
          <div className="grid gap-2">
            <CardTitle className="text-section">
              <h2 id="portfolio-empty-title">{copy.title}</h2>
            </CardTitle>
            <p className="text-base text-pretty text-muted-foreground">
              {copy.description}
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div className="grid gap-2">
            <h3 className="text-eyebrow text-muted-foreground uppercase">
              {copy.stepsTitle}
            </h3>
            <ol className="divide-y rounded-xl border">
              {steps.map((step) => (
                <li
                  key={step.label}
                  className="flex min-h-13 items-center gap-3 px-4 py-3"
                >
                  {step.done ? (
                    <CircleCheckIcon
                      aria-hidden
                      className="size-5 shrink-0 text-brand"
                    />
                  ) : (
                    <CircleIcon
                      aria-hidden
                      className="size-5 shrink-0 text-border"
                    />
                  )}
                  <span
                    className={cn(
                      "flex-1",
                      step.done
                        ? "text-muted-foreground line-through decoration-border"
                        : !step.soon && "font-medium",
                      step.soon && "text-muted-foreground",
                    )}
                  >
                    {step.label}
                    {step.done && (
                      <span className="sr-only"> ({copy.done})</span>
                    )}
                  </span>
                  {step.soon && <Badge variant="secondary">{copy.soon}</Badge>}
                </li>
              ))}
            </ol>
          </div>
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldCheckIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-brand"
            />
            {copy.assurance}
          </p>
        </CardContent>
      </Card>

      {/* On a phone the next step sits in the thumb zone, above the home bar. */}
      <div className="sticky bottom-0 -mx-4 bg-linear-to-t from-canvas from-70% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:bg-none sm:p-0">
        <Link
          href={routes.connectBrokerage}
          className={buttonVariants({ size: "lg", className: "w-full" })}
        >
          {copy.cta}
          <ArrowRightIcon aria-hidden />
        </Link>
      </div>
    </section>
  )
}

/** Brokerage connections are off (no SnapTrade keys in this environment). */
export function PortfolioUnavailable() {
  return (
    <Notice
      tone="learn"
      icon={CircleAlertIcon}
      title={brokerageContent.unavailable.title}
    >
      {brokerageContent.unavailable.description}
    </Notice>
  )
}

/** The provider didn't answer. Details are in the server log. */
export function PortfolioLoadError() {
  return (
    <Notice
      role="alert"
      tone="attention"
      icon={CircleAlertIcon}
      title={brokerageContent.loadError.title}
    >
      {brokerageContent.loadError.description}
    </Notice>
  )
}

export function PortfolioSkeleton() {
  return (
    <div
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-8"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading your portfolio…</span>
      <div className="grid content-start gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-14 w-64 max-w-full" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-7 h-56 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <Skeleton className="h-56 rounded-2xl" />
    </div>
  )
}
