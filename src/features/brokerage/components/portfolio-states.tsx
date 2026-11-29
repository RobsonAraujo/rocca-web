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

import { portfolioGrid, portfolioRail } from "./portfolio-layout"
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

  // Phones: welcome, steps, then the button in the thumb zone. Wide
  // screens: the welcome and its button on the left, the steps beside them.
  return (
    <section
      aria-labelledby="portfolio-empty-title"
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-x-12 lg:gap-y-8"
    >
      <div className="grid content-end gap-4 lg:col-start-1 lg:row-start-1">
        <IconTile icon={LandmarkIcon} tone="brand" size="lg" />
        <div className="grid gap-2">
          <h2 id="portfolio-empty-title" className="text-section text-balance">
            {copy.title}
          </h2>
          <p className="max-w-lg text-base text-pretty text-muted-foreground">
            {copy.description}
          </p>
        </div>
      </div>

      <Card className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <CardHeader>
          <CardTitle className="text-eyebrow text-muted-foreground uppercase">
            <h3>{copy.stepsTitle}</h3>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5">
          <ol className="divide-y rounded-xl border">
            {steps.map((step) => (
              <li
                key={step.label}
                className="flex min-h-13 items-center gap-3 px-4 py-3 text-sm"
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
                  {step.done && <span className="sr-only"> ({copy.done})</span>}
                </span>
                {step.soon && <Badge variant="secondary">{copy.soon}</Badge>}
              </li>
            ))}
          </ol>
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
      <div className="sticky bottom-0 -mx-4 bg-linear-to-t from-canvas from-70% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:bg-none sm:p-0 lg:col-start-1 lg:row-start-2 lg:self-start">
        <Link
          href={routes.connectBrokerage}
          className={buttonVariants({
            size: "lg",
            className: "w-full sm:w-auto",
          })}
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
    <div className={portfolioGrid} aria-busy="true" aria-live="polite">
      <span className="sr-only">{brokerageContent.loading}</span>
      <Skeleton className="h-64 rounded-xl" />
      <div className={portfolioRail}>
        <Skeleton className="h-60 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
      </div>
      <Skeleton className="h-96 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )
}
