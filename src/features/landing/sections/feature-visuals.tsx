import { CheckIcon, ReceiptIcon, SparklesIcon } from "lucide-react"

import { ProgressRing } from "@/components/product/progress-ring"
import { toneClasses } from "@/components/product/tone"
import { illustrations, preview, showcase } from "@/features/landing/content"
import { cn } from "@/lib/utils"

/*
 * Small static product vignettes for the feature grid's cells. Purely
 * decorative: the card's title and description carry the meaning, so the
 * card hides these from assistive tech.
 */

/**
 * Panels are size containers: on very small phones (< 17rem of content
 * width) secondary details drop out instead of colliding.
 */
const panel =
  "@container w-full max-w-sm rounded-lg border border-border bg-card p-4"

/** Hidden when the panel is too narrow to show it beside the main label. */
const roomy = "hidden @[17rem]:inline"

/** Every account as a ledger row: where it lives and what Rocca may do there. */
export function AccountsVisual() {
  const { accounts } = illustrations
  return (
    <div className={panel}>
      <div className="flex items-baseline justify-between gap-3 border-b pb-2.5">
        <span className="font-mono text-xs text-muted-foreground uppercase">
          {showcase.totalLabel}
        </span>
        <span className="text-sm font-semibold tabular-nums">
          {preview.portfolio.value}
        </span>
      </div>
      <ul className="divide-y text-xs">
        {accounts.map((account) => (
          <li
            key={account.name}
            className="flex items-center justify-between gap-2 py-2"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="font-medium">{account.name}</span>
              <span className={cn("text-muted-foreground", roomy)}>
                {account.institution}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <span className="rounded-sm border px-1 font-mono text-xs text-muted-foreground uppercase">
                {account.access}
              </span>
              <span className="font-medium tabular-nums">{account.value}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function MovesVisual() {
  const { moves } = illustrations
  return (
    <div className={panel}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-xs text-muted-foreground uppercase">
          {moves.title}
        </span>
        <span className={cn("text-xs font-medium text-gain", roomy)}>
          {preview.portfolio.change}
        </span>
      </div>
      <ul className="mt-4 space-y-3">
        {moves.items.map((move) => (
          <li
            key={move.symbol}
            className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-3 text-xs"
          >
            <span className="font-medium">{move.symbol}</span>
            <span className="h-1.5 overflow-hidden bg-muted">
              <span
                className="block h-full bg-brand-800"
                style={{ width: `${move.share}%` }}
              />
            </span>
            <span className="font-medium tabular-nums">{move.amount}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Same idiom as the dashboard: amber "needs you", tax line, green Approve. */
export function ApprovalVisual() {
  const { approval } = illustrations
  const { order } = preview
  return (
    <div className={panel}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{approval.title}</p>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-sm px-1.5 py-0.5 font-mono text-xs uppercase",
            toneClasses.attention.tile,
          )}
        >
          <span className="size-1.5 rounded-full bg-attention" />
          {approval.status}
        </span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{approval.detail}</p>
      <p className="mt-2 flex items-center gap-1.5 text-xs">
        <ReceiptIcon className="size-3.5 shrink-0 text-brand" aria-hidden />
        <span className="font-semibold text-brand">
          {order.taxSmart.estimate}
        </span>
        <span className="text-muted-foreground">
          · {order.taxSmart.account}
        </span>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <span
          className={cn(
            "inline-flex h-8 items-center justify-center gap-1 rounded-md bg-primary text-xs font-medium text-primary-foreground",
          )}
        >
          <CheckIcon className="size-3.5" aria-hidden />
          {order.approve}
        </span>
        <span className="inline-flex h-8 items-center justify-center rounded-md border border-border text-xs font-medium text-muted-foreground">
          {order.dismiss}
        </span>
      </div>
    </div>
  )
}

/** Lesson progress and the next lesson, picked from what you own (blue = learning). */
export function LearnVisual() {
  const { progress, next } = illustrations.learn
  return (
    <div className={panel}>
      <div className="flex items-center gap-3">
        <ProgressRing
          done={progress.done}
          total={progress.total}
          className="size-14"
        />
        <div className="min-w-0">
          <p className={cn("text-xs font-semibold", toneClasses.learn.text)}>
            {next.meta}
          </p>
          <p className="mt-0.5 text-sm font-medium text-balance">
            {next.title}
          </p>
        </div>
      </div>
      <p
        className={cn(
          "mt-3 flex items-start gap-1.5 rounded-lg px-2.5 py-2 text-xs text-muted-foreground",
          toneClasses.learn.soft,
        )}
      >
        <SparklesIcon
          className={cn("mt-px size-3.5 shrink-0", toneClasses.learn.text)}
          aria-hidden
        />
        {next.reason}
      </p>
    </div>
  )
}
