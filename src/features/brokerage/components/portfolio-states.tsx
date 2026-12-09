import { ArrowRightIcon, CircleAlertIcon, ShieldCheckIcon } from "lucide-react"
import Link from "next/link"
import type { CSSProperties } from "react"

import { Notice } from "@/components/product/notice"
import { GhostBar } from "@/components/product/segmented-bar"
import { StepMarker } from "@/components/product/step-marker"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { routes } from "@/config/routes"
import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"

import { PortfolioSync } from "./portfolio-sync"

/** Entrance order (see `animate-rise`). */
const rise = (index: number) => ({ "--i": index }) as CSSProperties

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
    <section aria-labelledby="portfolio-empty-title" className="grid gap-4">
      <Card className="animate-rise gap-6" style={rise(1)}>
        <CardContent className="grid gap-3">
          <h2
            id="portfolio-empty-title"
            className="max-w-[20ch] text-section text-balance"
          >
            {copy.title}
          </h2>
          <p className="max-w-xl text-base text-pretty text-muted-foreground">
            {copy.description}
          </p>
        </CardContent>

        {/* What will fill in once a brokerage is connected. */}
        <CardContent>
          <GhostBar className="h-20 sm:h-24" />
        </CardContent>

        <CardContent className="grid gap-3">
          <h3 className="text-eyebrow text-muted-foreground uppercase">
            {copy.stepsTitle}
          </h3>
          <ol className="grid gap-2">
            {steps.map((step, index) => (
              <li
                key={step.label}
                className="flex min-h-14 items-center gap-3 rounded-lg bg-muted px-4 py-3"
              >
                <StepMarker index={index} done={step.done} />
                <span
                  className={cn(
                    "flex-1",
                    step.done
                      ? "text-muted-foreground line-through decoration-muted-foreground/40"
                      : !step.soon && "font-medium",
                    step.soon && "text-muted-foreground",
                  )}
                >
                  {step.label}
                  {step.done && <span className="sr-only"> ({copy.done})</span>}
                </span>
                {step.soon && <Badge variant="outline">{copy.soon}</Badge>}
              </li>
            ))}
          </ol>
        </CardContent>

        <CardContent>
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldCheckIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-brand"
            />
            {copy.assurance}
          </p>
        </CardContent>
      </Card>

      {/* On a phone the next step sits in the thumb zone, above the tab bar. */}
      <div className="sticky bottom-(--app-inset-bottom) -mx-4 bg-canvas/85 px-4 py-3 backdrop-blur-xl sm:static sm:mx-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <Link
          href={routes.connectBrokerage}
          className={buttonVariants({
            size: "lg",
            className: "h-12 w-full press sm:w-auto sm:px-6",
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
