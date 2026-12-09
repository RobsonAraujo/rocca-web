import { CheckIcon, ReceiptIcon } from "lucide-react"

import { BrandLogo, BrandMark } from "@/components/layout/logo"
import { OrderLines } from "@/components/product/order-lines"
import { SegmentedBar } from "@/components/product/segmented-bar"
import { illustrations, preview, showcase } from "@/features/landing/content"

import { AccountsTile, accountFill, ApprovalTile } from "./showcase-tiles"

/**
 * Static, decorative product shot: a phone running the app (the total, the
 * agent's morning note and a proposed rebalance), rising from the bottom of
 * the hero's Night band over a soft brand glow, with two app tiles
 * floating beside it on wide screens. One image for
 * assistive tech; the "Simulated" label is on screen.
 */
export function ProductShowcase() {
  const { order } = preview
  return (
    <div
      aria-label="Simulated preview: Rocca suggests rebalancing an oversized NVDA position and waits for your approval."
      role="img"
      className="relative h-[30rem] overflow-hidden bg-radial-[ellipse_at_50%_100%] from-brand/60 via-brand/15 via-45% to-transparent to-70% pt-4 text-foreground sm:h-[34rem] sm:pt-6"
    >
      <AccountsTile className="absolute top-28 left-8 hidden -rotate-2 lg:block xl:left-16" />
      <ApprovalTile className="absolute top-52 right-8 hidden rotate-2 lg:block xl:right-16" />

      <div className="relative mx-auto w-[19rem] rounded-t-[2.75rem] bg-night-raised p-2.5 pb-0 shadow-float ring-1 ring-night-foreground/15 sm:w-[20.5rem]">
        <div className="grid h-[40rem] content-start gap-3 rounded-t-[2.25rem] bg-canvas px-3.5 pt-5 text-left">
          <div className="flex items-center justify-between px-1">
            <BrandLogo className="text-base" markClassName="size-5" />
            <span className="rounded-full bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-foreground/10">
              {preview.label}
            </span>
          </div>

          <div className="grid gap-1 rounded-2xl bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {showcase.totalLabel}
            </p>
            <p className="text-3xl font-semibold tracking-[-0.04em] tabular-nums">
              {preview.portfolio.value}
            </p>
            <p className="text-xs font-medium text-gain">
              {preview.portfolio.change}
            </p>
            <SegmentedBar
              className="mt-3 h-2"
              segments={illustrations.accounts.map((account, index) => ({
                key: account.name,
                share: account.share / 100,
                className: accountFill(index),
              }))}
            />
          </div>

          <div className="grid gap-2 rounded-2xl rounded-tl-md bg-forest p-4 text-sm leading-relaxed text-forest-foreground">
            <p className="flex items-center gap-2 text-xs font-medium text-forest-muted">
              <BrandMark className="size-4 text-lichen" />
              <span className="text-forest-foreground">
                {showcase.author}
              </span>· {showcase.time}
            </p>
            {preview.messages.map((message, index) => (
              <p
                key={message}
                className={index > 0 ? "text-forest-muted" : undefined}
              >
                {message}
              </p>
            ))}
          </div>

          <div className="grid gap-2 rounded-2xl bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {order.title}
            </p>
            <OrderLines lines={order.lines} />
            <p className="flex items-center gap-1.5 text-xs">
              <ReceiptIcon className="size-3.5 shrink-0 text-brand" />
              <span className="font-semibold whitespace-nowrap text-brand">
                {order.taxSmart.estimate}
              </span>
              <span className="truncate text-muted-foreground">
                {order.taxSmart.account}
              </span>
            </p>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                <CheckIcon className="size-4" />
                {order.approve}
              </span>
              <span className="inline-flex h-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                {order.dismiss}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
