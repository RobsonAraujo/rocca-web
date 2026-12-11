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

import { dashboardContent } from "../content"

import {
  BankDemo,
  BriefDemo,
  GoalsDemo,
  PlaceDemo,
  TaxDemo,
} from "./tomorrow-demos"

const copy = dashboardContent.tomorrow

/**
 * 🚩 Static "where Rocca is going" for the demo. Flat ledger trigger (like
 * the rest of the Overview), opens into product previews with a tiny UI
 * demo in each card. See docs/red-flags.md, item 5.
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
    <div className="overflow-hidden rounded-xl bg-forest text-forest-foreground">
      <div className="grid gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
        <header className="grid gap-2">
          <p className="flex items-center gap-2 font-mono text-eyebrow text-lichen uppercase">
            <MessageSquareTextIcon aria-hidden className="size-4" />
            {m.title}
          </p>
          <p className="text-sm text-pretty text-forest-muted">{m.body}</p>
        </header>
      </div>
      <BriefDemo />
      <div className="grid gap-3 px-5 pt-4 pb-5 sm:px-6 sm:pb-6">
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
    </div>
  )
}

function PlaceMoment() {
  const m = copy.moments.place
  return (
    <li className="grid gap-0 overflow-hidden rounded-xl border">
      <header className="grid gap-2 p-4 pb-3 sm:p-5 sm:pb-3">
        <div className="flex items-center gap-3">
          <IconTile icon={ZapIcon} tone="brand" size="sm" />
          <p className="text-sm font-medium">{m.title}</p>
        </div>
        <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
      </header>
      <PlaceDemo className="mx-4 mb-3 sm:mx-5" />
      <div className="grid gap-3 border-t border-border px-4 py-3 sm:px-5">
        <ol className="grid gap-2 text-sm">
          {m.steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="w-4 shrink-0 font-mono text-eyebrow text-muted-foreground tabular-nums">
                {index + 1}
              </span>
              <span className="text-pretty">{step}</span>
            </li>
          ))}
        </ol>
        <p className="text-xs text-muted-foreground">{m.note}</p>
      </div>
    </li>
  )
}

function TaxMoment() {
  const m = copy.moments.tax
  return (
    <li className="grid gap-0 overflow-hidden rounded-xl border">
      <header className="grid gap-2 p-4 pb-3 sm:p-5 sm:pb-3">
        <div className="flex items-center gap-3">
          <IconTile icon={ReceiptIcon} tone="control" size="sm" />
          <p className="text-sm font-medium">{m.title}</p>
        </div>
        <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
      </header>
      <TaxDemo className="mx-4 mb-3 sm:mx-5" />
      <p className="border-t border-border px-4 py-3 text-sm text-pretty text-muted-foreground sm:px-5">
        {m.why}
      </p>
    </li>
  )
}

function GoalsMoment() {
  const m = copy.moments.goals
  return (
    <li className="grid gap-0 overflow-hidden rounded-xl border sm:col-span-2 sm:grid-cols-[minmax(12rem,0.9fr)_minmax(0,1.2fr)]">
      <GoalsDemo className="border-b border-border sm:border-r sm:border-b-0" />
      <div className="grid gap-3 p-4 sm:p-5">
        <header className="grid gap-2">
          <div className="flex items-center gap-3">
            <IconTile icon={TargetIcon} tone="attention" size="sm" />
            <p className="text-sm font-medium">{m.title}</p>
          </div>
          <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
        </header>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid gap-0.5">
            <p className="font-mono text-sm tabular-nums">{m.saved}</p>
            <p className="text-xs text-muted-foreground">{m.target}</p>
          </div>
          <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand">
            {m.status}
          </span>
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
    <div className="grid gap-3 border-t border-border pt-4">
      <div className="flex items-center gap-3">
        <IconTile icon={LandmarkIcon} tone="brand" size="sm" />
        <p className="text-sm font-medium">{m.title}</p>
      </div>
      <p className="text-sm text-pretty text-muted-foreground">{m.body}</p>
      <BankDemo />
      <p className="text-xs text-muted-foreground">{m.note}</p>
    </div>
  )
}
