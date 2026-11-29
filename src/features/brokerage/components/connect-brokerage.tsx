import { ArrowLeftIcon, CircleAlertIcon, CircleCheckIcon } from "lucide-react"
import Link from "next/link"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { routes } from "@/config/routes"

import { brokerageContent } from "../content"
import type { ConnectBrokerageState } from "../types"

import { ConnectForm } from "./connect-form"

const copy = brokerageContent.connect

/**
 * The step before SnapTrade's portal: what connecting means, then consent.
 * Wide screens read it side by side; phones read the points first and find
 * the form right under them.
 */
export function ConnectBrokerage({ state }: { state: ConnectBrokerageState }) {
  if (state.status === "unavailable") {
    return (
      <ConnectLayout>
        <Alert className="lg:col-span-2">
          <CircleAlertIcon aria-hidden />
          <AlertTitle>{brokerageContent.unavailable.title}</AlertTitle>
          <AlertDescription>
            {brokerageContent.unavailable.description}
          </AlertDescription>
        </Alert>
      </ConnectLayout>
    )
  }

  return (
    <ConnectLayout>
      <ul className="grid content-start gap-4">
        {copy.points.map((point) => (
          <li key={point} className="flex gap-3 text-sm leading-relaxed">
            <CircleCheckIcon
              aria-hidden
              className="mt-0.5 size-[1.125rem] shrink-0 text-brand"
            />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <Card className="lg:self-start">
        <CardContent className="grid gap-5">
          <ConnectForm
            hasAcceptedTerms={state.hasAcceptedTerms}
            termsUrl={state.termsUrl}
          />
          <p className="text-sm text-muted-foreground">
            {copy.privacy.before}
            <Link
              href={routes.privacy}
              className="underline underline-offset-4 hover:text-foreground"
            >
              {copy.privacy.link}
            </Link>
            {copy.privacy.after}
          </p>
        </CardContent>
      </Card>
    </ConnectLayout>
  )
}

export function ConnectBrokerageSkeleton() {
  return (
    <ConnectLayout>
      <div
        className="grid content-start gap-4"
        aria-busy="true"
        aria-live="polite"
      >
        <span className="sr-only">{brokerageContent.loading}</span>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
        <Skeleton className="h-4 w-3/6" />
      </div>
      <Skeleton className="h-44 rounded-xl" />
    </ConnectLayout>
  )
}

function ConnectLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-4xl gap-8">
      <div className="grid gap-5">
        <Link
          href={routes.dashboard}
          className="-mx-1 inline-flex w-fit items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <ArrowLeftIcon aria-hidden className="size-4" />
          {copy.back}
        </Link>
        <div className="grid max-w-2xl gap-2">
          <h1 className="text-section">{copy.title}</h1>
          <p className="text-base text-pretty text-muted-foreground">
            {copy.intro}
          </p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
        {children}
      </div>
    </div>
  )
}
