import { ChevronLeftIcon, CircleAlertIcon } from "lucide-react"
import Link from "next/link"

import { Notice } from "@/components/product/notice"
import { Statement } from "@/components/product/statement"
import { StepMarker } from "@/components/product/step-marker"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"
import type { ConnectBrokerageState } from "../types"

import { ConnectForm } from "./connect-form"

const copy = brokerageContent.connect

/**
 * The step before SnapTrade's portal: what connecting means, as a numbered
 * list, beside the consent card. On a phone the consent stays in the thumb
 * zone, above the tab bar, while the points scroll.
 */
export function ConnectBrokerage({ state }: { state: ConnectBrokerageState }) {
  return (
    <ConnectLayout
      consent={
        state.status === "ready" && (
          <>
            <ConnectForm
              hasAcceptedTerms={state.hasAcceptedTerms}
              termsUrl={state.termsUrl}
            />
            <p className="text-sm text-muted-foreground">
              {copy.privacy.before}
              <Link
                href={routes.privacy}
                className="text-foreground underline underline-offset-4 transition-colors hover:text-brand"
              >
                {copy.privacy.link}
              </Link>
              {copy.privacy.after}
            </p>
          </>
        )
      }
    >
      {state.status === "unavailable" ? (
        <Notice
          tone="learn"
          icon={CircleAlertIcon}
          title={brokerageContent.unavailable.title}
        >
          {brokerageContent.unavailable.description}
        </Notice>
      ) : (
        <Card className="gap-0 py-0">
          <ol className="divide-y">
            {copy.points.map((point, index) => (
              <li
                key={point}
                className="flex items-start gap-4 px-5 py-4 text-base text-pretty"
              >
                <StepMarker index={index} />
                <span className="pt-0.5">{point}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </ConnectLayout>
  )
}

export function ConnectBrokerageSkeleton() {
  return (
    <ConnectLayout
      consent={
        <div className="grid gap-4" aria-hidden>
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-12" />
        </div>
      }
    >
      <Card className="gap-0 py-0" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading…</span>
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className="flex gap-4 border-b px-5 py-4 last:border-b-0"
          >
            <Skeleton className="size-7 rounded-full" />
            <Skeleton className="h-6 flex-1" />
          </div>
        ))}
      </Card>
    </ConnectLayout>
  )
}

function ConnectLayout({
  consent,
  children,
}: {
  consent?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-x-8">
      <div className="grid min-w-0 content-start gap-6">
        <Link
          href={routes.dashboard}
          className="inline-flex h-9 w-fit press items-center gap-1 rounded-full bg-card pr-3.5 pl-2 text-sm font-medium ring-1 ring-foreground/10 transition outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <ChevronLeftIcon aria-hidden className="size-4" />
          {copy.back}
        </Link>
        <div className="grid gap-3 px-1">
          <h1 className="animate-rise text-title">{copy.title}</h1>
          <Statement text={copy.intro} className="max-w-2xl text-lg" />
        </div>
        {children}
      </div>
      {consent && (
        <div className="grid content-start gap-4 border-t bg-canvas/90 py-4 backdrop-blur-xl max-lg:sticky max-lg:bottom-(--app-inset-bottom) max-lg:-mx-4 max-lg:px-4 lg:sticky lg:top-24 lg:mt-15 lg:self-start lg:rounded-xl lg:border-0 lg:bg-card lg:p-6 lg:ring-1 lg:ring-foreground/10 lg:backdrop-blur-none">
          {consent}
        </div>
      )}
    </div>
  )
}
