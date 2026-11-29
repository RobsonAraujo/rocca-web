import { ArrowLeftIcon, CheckIcon, CircleAlertIcon } from "lucide-react"
import Link from "next/link"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import type { ConnectBrokerageState } from "../types"

import { ConnectForm } from "./connect-form"

const copy = brokerageContent.connect

/** The step before SnapTrade's portal: what connecting means, and consent. */
export function ConnectBrokerage({ state }: { state: ConnectBrokerageState }) {
  return (
    <ConnectLayout>
      <CardContent className="space-y-6">
        {state.status === "unavailable" ? (
          <Alert>
            <CircleAlertIcon aria-hidden />
            <AlertTitle>{brokerageContent.unavailable.title}</AlertTitle>
            <AlertDescription>
              {brokerageContent.unavailable.description}
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <ul className="space-y-3 text-sm">
              {copy.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <CheckIcon
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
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
          </>
        )}
      </CardContent>
    </ConnectLayout>
  )
}

export function ConnectBrokerageSkeleton() {
  return (
    <ConnectLayout>
      <CardContent className="space-y-4" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading…</span>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
        <Skeleton className="h-11 rounded-xl" />
      </CardContent>
    </ConnectLayout>
  )
}

function ConnectLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link
        href={routes.dashboard}
        className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeftIcon aria-hidden className="size-4" />
        {copy.back}
      </Link>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            <h1>{copy.title}</h1>
          </CardTitle>
          <CardDescription>{copy.intro}</CardDescription>
        </CardHeader>
        {children}
      </Card>
    </div>
  )
}
