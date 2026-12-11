import {
  LandmarkIcon,
  MessageSquareTextIcon,
  ReceiptIcon,
  TargetIcon,
  ZapIcon,
} from "lucide-react"

import { IconTile } from "@/components/product/tone"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import { dashboardContent } from "../content"

const copy = dashboardContent.tomorrow

/**
 * 🚩 Static "where Rocca is going" for the demo. Flat ledger trigger (like
 * the rest of the Overview), opens into detailed product previews — brief,
 * confirm-and-place, tax-smart, goals, bank. See docs/red-flags.md, item 5.
 */
export function TomorrowRail() {
  return (
    <section
      aria-label={copy.label}
      className="border-t border-foreground pt-3"
    >
      <Accordion>
        <AccordionItem value="tomorrow" className="border-0">
          <AccordionTrigger className="items-center gap-3 py-2 hover:no-underline">
            <span className="grid min-w-0 flex-1 gap-1 text-left">
              <span className="font-mono text-eyebrow text-muted-foreground uppercase">
                {copy.eyebrow}
              </span>
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-card-title">{copy.trigger}</span>
                <Badge variant="secondary">{copy.badge}</Badge>
              </span>
            </span>
          </AccordionTrigger>

          <AccordionContent className="grid gap-5 pt-2 pb-1">
            <p className="max-w-prose text-sm text-pretty text-muted-foreground">
              {copy.lede}
            </p>

            <BriefMoment />

            <ul className="grid gap-2 sm:grid-cols-2">
              <PlaceMoment />
              <TaxMoment />
              <GoalsMoment />
            </ul>

            <BankMoment />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}

function BriefMoment() {
  const m = copy.moments.brief
  return (
    <div className="grid gap-4 rounded-xl bg-forest p-5 text-forest-foreground sm:p-6">
      <header className="grid gap-2">
        <p className="flex items-center gap-2 font-mono text-eyebrow text-lichen uppercase">
          <MessageSquareTextIcon aria-hidden className="size-4" />
          {m.title}
        </p>
        <p className="text-sm text-pretty text-forest-muted">{m.body}</p>
      </header>
      <p className="text-card-title text-balance">{m.message}</p>
      <ol className="grid gap-2 border-t border-forest-foreground/15 pt-4 text-sm">
        {m.details.map((line, index) => (
          <li key={line} className="flex gap-3">
            <span className="font-mono text-eyebrow text-lichen tabular-nums">
              {index + 1}
            </span>
            <span className="text-pretty text-forest-foreground/90">
              {line}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-forest-muted">{m.note}</p>
    </div>
  )
}

function PlaceMoment() {
  const m = copy.moments.place
  return (
    <li className="grid gap-4 rounded-xl border p-4 sm:p-5">
      <header className="grid gap-2">
        <div className="flex items-center gap-3">
          <IconTile icon={ZapIcon} tone="brand" size="sm" />
          <p className="text-sm font-medium">{m.title}</p>
        </div>
        <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
      </header>
      <ol className="grid gap-2 border-y border-border py-3 text-sm">
        {m.steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="w-4 shrink-0 font-mono text-eyebrow text-muted-foreground tabular-nums">
              {index + 1}
            </span>
            <span className="text-pretty">{step}</span>
          </li>
        ))}
      </ol>
      <div className="grid gap-2">
        <Button size="lg" disabled className="h-11 w-full gap-2">
          <ZapIcon aria-hidden className="size-4" />
          {m.byText}
        </Button>
        <Button size="lg" variant="outline" disabled className="h-11 w-full">
          {m.inApp}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{m.note}</p>
    </li>
  )
}

function TaxMoment() {
  const m = copy.moments.tax
  return (
    <li className="grid gap-4 rounded-xl border p-4 sm:p-5">
      <header className="grid gap-2">
        <div className="flex items-center gap-3">
          <IconTile icon={ReceiptIcon} tone="control" size="sm" />
          <p className="text-sm font-medium">{m.title}</p>
        </div>
        <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
      </header>
      <div className="grid gap-3 rounded-lg bg-muted/50 p-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-mono text-sm font-medium">{m.trade}</p>
          <p className="font-mono text-eyebrow text-muted-foreground uppercase">
            {m.account}
          </p>
        </div>
        <div className="grid gap-0.5">
          <p className="text-display font-medium tracking-tight text-brand tabular-nums">
            {m.estimate}
          </p>
          <p className="text-sm text-muted-foreground">{m.comparison}</p>
        </div>
      </div>
      <p className="text-sm text-pretty text-muted-foreground">{m.why}</p>
    </li>
  )
}

function GoalsMoment() {
  const m = copy.moments.goals
  return (
    <li className="grid gap-4 rounded-xl border p-4 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-start sm:gap-8 sm:p-5">
      <header className="grid gap-2">
        <div className="flex items-center gap-3">
          <IconTile icon={TargetIcon} tone="attention" size="sm" />
          <p className="text-sm font-medium">{m.title}</p>
        </div>
        <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
        <p className="text-card-title">
          {m.goal}
          <span className="text-muted-foreground"> · {m.when}</span>
        </p>
      </header>
      <div className="grid gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid gap-0.5">
            <p className="font-mono text-sm tabular-nums">{m.saved}</p>
            <p className="text-xs text-muted-foreground">{m.target}</p>
          </div>
          <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand">
            {m.status}
          </span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={m.progress}
        >
          <div className="h-full w-1/2 rounded-full bg-brand" />
        </div>
        <p className="text-sm text-muted-foreground">{m.progress}</p>
        <p className="text-sm text-pretty text-muted-foreground">{m.pace}</p>
      </div>
    </li>
  )
}

function BankMoment() {
  const m = copy.bank
  return (
    <div className="grid gap-2 border-t border-border pt-4">
      <div className="flex items-center gap-3">
        <IconTile icon={LandmarkIcon} tone="brand" size="sm" />
        <p className="text-sm font-medium">{m.title}</p>
      </div>
      <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
      <p className="text-xs text-muted-foreground">{m.note}</p>
    </div>
  )
}
