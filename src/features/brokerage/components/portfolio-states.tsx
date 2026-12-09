import {
  ArrowRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ShieldCheckIcon,
} from "lucide-react"
import Link from "next/link"

import { Notice } from "@/components/product/notice"
import { GhostStrata } from "@/components/product/strata-bar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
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
    <section aria-labelledby="portfolio-empty-title" className="grid gap-10">
      <div className="grid gap-5">
        <h2
          id="portfolio-empty-title"
          className="max-w-[16ch] animate-rise font-display text-statement text-balance"
        >
          {copy.title}
        </h2>
        <p
          className="max-w-xl animate-rise text-lg text-pretty text-muted-foreground"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          {copy.description}
        </p>
      </div>

      {/* What will fill in once a brokerage is connected. */}
      <GhostStrata />

      <div className="grid gap-3">
        <h3 className="font-mono text-eyebrow text-muted-foreground uppercase">
          {copy.stepsTitle}
        </h3>
        <ol className="divide-y border-y">
          {steps.map((step, index) => (
            <li
              key={step.label}
              className="grid min-h-14 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 py-3"
            >
              <span
                aria-hidden
                className="font-mono text-sm text-muted-foreground"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span
                className={cn(
                  step.done
                    ? "text-muted-foreground line-through decoration-border"
                    : !step.soon && "font-medium",
                  step.soon && "text-muted-foreground",
                )}
              >
                {step.label}
                {step.done && <span className="sr-only"> ({copy.done})</span>}
              </span>
              {step.done && (
                <CircleCheckIcon aria-hidden className="size-5 text-brand" />
              )}
              {step.soon && (
                <Badge variant="secondary" className="font-mono uppercase">
                  {copy.soon}
                </Badge>
              )}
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

      {/* On a phone the next step sits in the thumb zone, above the tab bar. */}
      <div className="sticky bottom-(--app-inset-bottom) -mx-4 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <Link
          href={routes.connectBrokerage}
          className={buttonVariants({
            size: "lg",
            className: "h-12 w-full sm:w-auto sm:px-6",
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
    <div className="grid gap-12" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your portfolio…</span>
      <div className="grid gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-16 w-72 max-w-full" />
        <Skeleton className="h-5 w-48" />
        <div className="mt-4 grid grid-cols-3 gap-4 border-y py-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      </div>
      <div className="grid gap-5 border-t border-foreground pt-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-64 max-w-full" />
        <GhostStrata className="animate-pulse" />
      </div>
      <div className="grid border-t border-foreground">
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex h-16 items-center gap-4 border-b">
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  )
}
