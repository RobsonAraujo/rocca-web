import { ArrowRightIcon, CircleAlertIcon, ShieldCheckIcon } from "lucide-react"
import Link from "next/link"
import type { CSSProperties } from "react"

import { Notice } from "@/components/product/notice"
import { SectionHeading } from "@/components/product/section-heading"
import { StepMarker } from "@/components/product/step-marker"
import { GhostWaffle } from "@/components/product/waffle-chart"
import { buttonVariants } from "@/components/ui/button"
import { routes } from "@/config/routes"
import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"

import { PortfolioSync } from "./portfolio-sync"

/** Entrance order (see `animate-rise`). */
const rise = (index: number) => ({ "--i": index }) as CSSProperties

/**
 * No brokerage yet: a welcome and the next step, instead of a page of zeros,
 * drawn as the same flat ledger the portfolio will fill: an ink-ruled
 * heading, empty squares where the money will show, then ruled steps.
 * Right after connecting, SnapTrade may not list the new connection yet, so
 * `waitingFor` shows the sync notice instead. `steps={false}` leaves out
 * the steps and the button, for a page that already shows the way.
 */
export function PortfolioEmpty({
  waitingFor = null,
  steps: showSteps = true,
}: {
  waitingFor?: { since: string | null } | null
  steps?: boolean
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
    { label: copy.steps.ask, done: false },
  ]

  return (
    <section aria-labelledby="portfolio-empty-title" className="grid gap-8">
      <div className="grid animate-rise gap-6" style={rise(1)}>
        <SectionHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          id="portfolio-empty-title"
          description={copy.description}
        />
        {/* What will fill in once a brokerage is connected. */}
        <GhostWaffle />
      </div>

      {showSteps && <EmptySteps steps={steps} />}
    </section>
  )
}

function EmptySteps({
  steps,
}: {
  steps: readonly { label: string; done: boolean }[]
}) {
  const copy = brokerageContent.empty
  return (
    <>
      <div className="grid animate-rise gap-3" style={rise(2)}>
        <h3 className="font-mono text-eyebrow text-muted-foreground uppercase">
          {copy.stepsTitle}
        </h3>
        <ol className="divide-y border-y">
          {steps.map((step, index) => (
            <li
              key={step.label}
              className="flex min-h-14 items-center gap-3 py-3"
            >
              <StepMarker index={index} done={step.done} />
              <span
                className={cn(
                  "flex-1",
                  step.done
                    ? "text-muted-foreground line-through decoration-muted-foreground/40"
                    : "font-medium",
                )}
              >
                {step.label}
                {step.done && <span className="sr-only"> ({copy.done})</span>}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldCheckIcon
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-brand"
          />
          {copy.assurance}
        </p>
      </div>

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
    </>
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
