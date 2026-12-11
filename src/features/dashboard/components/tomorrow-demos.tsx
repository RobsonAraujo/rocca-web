import { CheckIcon, LandmarkIcon, Link2Icon } from "lucide-react"

import { toneClasses } from "@/components/product/tone"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"

const copy = dashboardContent.tomorrow

/** Tiny product previews inside each Tomorrow card. Static; no API. */

export function BriefDemo({ className }: { className?: string }) {
  const m = copy.moments.brief
  return (
    <div
      aria-hidden
      className={cn(
        "grid justify-items-center gap-3 bg-forest-raised/40 py-5",
        className,
      )}
    >
      <div className="w-[min(100%,14rem)] rounded-[1.35rem] bg-night p-2 shadow-float ring-1 ring-forest-foreground/10">
        <div className="rounded-[1.05rem] bg-forest px-3 pt-3 pb-4 text-forest-foreground">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[0.65rem] text-lichen uppercase">
              {m.demo.from}
            </span>
            <span className="text-[0.65rem] text-forest-muted">
              {m.demo.time}
            </span>
          </div>
          <div className="rounded-2xl rounded-tl-md bg-forest-raised px-3 py-2.5 text-sm leading-snug text-pretty">
            {m.message}
          </div>
          <div className="mt-2.5 inline-flex h-7 items-center rounded-full bg-lichen/15 px-2.5 text-xs font-medium text-lichen">
            {m.demo.reply}
          </div>
        </div>
      </div>
    </div>
  )
}

export function PlaceDemo({ className }: { className?: string }) {
  const m = copy.moments.place
  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden rounded-xl bg-brand/[0.08] p-3 ring-1 ring-brand/20",
        className,
      )}
    >
      <div className="grid gap-3 rounded-lg bg-card p-3 ring-1 ring-brand/15">
        <p className="text-sm font-semibold tracking-tight text-brand">
          {m.demo.heading}
        </p>
        <ul className="grid gap-1.5 text-sm">
          {m.demo.lines.map((line) => (
            <li
              key={line.detail}
              className="flex items-baseline justify-between gap-3 border-t border-brand/10 pt-1.5 first:border-0 first:pt-0"
            >
              <span>
                <span
                  className={cn(
                    "font-semibold tracking-wide uppercase",
                    line.side === "Buy" ? "text-brand" : "text-attention",
                  )}
                >
                  {line.side}
                </span>{" "}
                <span className="font-mono text-muted-foreground">
                  {line.detail}
                </span>
              </span>
              <span className="font-medium tabular-nums">{line.amount}</span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <span className="grid h-9 place-items-center rounded-full bg-brand text-xs font-medium text-brand-foreground">
            {m.byText}
          </span>
          <span className="grid h-9 place-items-center rounded-full border border-brand/25 bg-brand-50 text-xs font-medium text-brand">
            {m.inApp}
          </span>
        </div>
      </div>
    </div>
  )
}

export function TaxDemo({ className }: { className?: string }) {
  const m = copy.moments.tax
  return (
    <div
      aria-hidden
      className={cn(
        "grid gap-2 overflow-hidden rounded-xl bg-control/[0.08] p-3 ring-1 ring-control/20",
        className,
      )}
    >
      <p className="text-center font-mono text-[0.65rem] text-control uppercase">
        {m.trade}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <div className="grid gap-1 rounded-lg bg-card p-3 ring-2 ring-control/35">
          <p className="flex items-center gap-1 font-mono text-[0.65rem] text-control uppercase">
            <CheckIcon className="size-3" strokeWidth={2.5} />
            {m.demo.pick}
          </p>
          <p className="text-sm font-semibold">{m.account}</p>
          <p className="text-lg font-medium tracking-tight text-control tabular-nums">
            {m.estimate}
          </p>
        </div>
        <div className="grid gap-1 rounded-lg bg-card/80 p-3 ring-1 ring-foreground/8">
          <p className="font-mono text-[0.65rem] text-muted-foreground uppercase">
            {m.demo.taxable}
          </p>
          <p className="text-sm font-medium text-muted-foreground">Brokerage</p>
          <p className="text-lg font-medium tracking-tight text-muted-foreground tabular-nums line-through decoration-attention/50">
            {m.demo.taxableTax}
          </p>
        </div>
      </div>
    </div>
  )
}

export function GoalsDemo({ className }: { className?: string }) {
  const m = copy.moments.goals
  return (
    <div
      aria-hidden
      className={cn(
        "grid justify-items-center gap-3 bg-attention/[0.06] p-4",
        className,
      )}
    >
      <div className="relative grid size-24 place-items-center">
        <svg viewBox="0 0 96 96" className="size-24 -rotate-90" aria-hidden>
          <circle
            cx="48"
            cy="48"
            r="40"
            fill="none"
            className="stroke-attention/20"
            strokeWidth="8"
          />
          <circle
            cx="48"
            cy="48"
            r="40"
            fill="none"
            className="stroke-attention"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${0.53 * 2 * Math.PI * 40} ${2 * Math.PI * 40}`}
          />
        </svg>
        <span className="absolute font-mono text-sm font-semibold text-attention tabular-nums">
          {m.demo.percent}
        </span>
      </div>
      <div className="grid justify-items-center gap-0.5 text-center">
        <p className="text-sm font-semibold">{m.goal}</p>
        <p className="text-xs text-muted-foreground">{m.when}</p>
      </div>
    </div>
  )
}

export function BankDemo({ className }: { className?: string }) {
  const m = copy.bank.demo
  const tone = toneClasses.learn
  return (
    <div
      aria-hidden
      className={cn(
        "flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-learn/[0.08] p-4 ring-1 ring-learn/20 sm:gap-3",
        className,
      )}
    >
      <AccountChip icon={LandmarkIcon} label={m.broker} value={m.brokerValue} />
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full",
          tone.tile,
        )}
      >
        <Link2Icon className="size-3.5" strokeWidth={2.25} />
        <span className="sr-only">{m.link}</span>
      </span>
      <AccountChip icon={LandmarkIcon} label={m.bank} value={m.bankValue} />
    </div>
  )
}

function AccountChip({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof LandmarkIcon
  label: string
  value: string
}) {
  return (
    <div className="grid min-w-0 flex-1 gap-1 rounded-lg bg-card p-3 ring-1 ring-learn/15">
      <Icon className="size-3.5 text-learn" aria-hidden />
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <p className="font-mono text-sm font-semibold tabular-nums">{value}</p>
    </div>
  )
}
