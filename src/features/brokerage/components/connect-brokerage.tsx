import { ArrowLeftIcon, CircleAlertIcon } from "lucide-react"
import Link from "next/link"

import { Notice } from "@/components/product/notice"
import { Statement } from "@/components/product/statement"
import { Skeleton } from "@/components/ui/skeleton"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"
import type { ConnectBrokerageState } from "../types"

import { ConnectForm } from "./connect-form"

const copy = brokerageContent.connect

/**
 * The step before SnapTrade's portal: what connecting means, as numbered
 * points, beside the consent. On a phone the consent stays in the thumb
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
                className="text-foreground underline underline-offset-4 transition-colors duration-300 ease-out-quint hover:text-brand"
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
        <ol className="divide-y border-y">
          {copy.points.map((point, index) => (
            <li
              key={point}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-4 text-base text-pretty"
            >
              <span
                aria-hidden
                className="pt-0.5 font-mono text-sm text-muted-foreground"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ol>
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
      <div className="grid gap-4" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading…</span>
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-6 w-full" />
        ))}
      </div>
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
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-x-14">
      <div className="grid min-w-0 content-start gap-8">
        <Link
          href={routes.dashboard}
          className="inline-flex min-h-11 w-fit items-center gap-2 font-mono text-eyebrow text-muted-foreground uppercase transition-colors duration-300 ease-out-quint outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <ArrowLeftIcon aria-hidden className="size-4" />
          {copy.back}
        </Link>
        <div className="grid gap-4">
          <h1 className="animate-rise font-display text-title">{copy.title}</h1>
          <Statement text={copy.intro} className="max-w-2xl text-lg" />
        </div>
        {children}
      </div>
      {consent && (
        <div className="grid content-start gap-4 border-t bg-background py-4 max-lg:sticky max-lg:bottom-(--app-inset-bottom) max-lg:-mx-4 max-lg:px-4 lg:sticky lg:top-20 lg:self-start lg:rounded-xl lg:border lg:bg-card lg:p-6">
          {consent}
        </div>
      )}
    </div>
  )
}
