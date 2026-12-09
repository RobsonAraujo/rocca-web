import { CheckIcon, ReceiptIcon, XIcon } from "lucide-react"

import { BrandMark } from "@/components/layout/logo"
import { OrderLines } from "@/components/product/order-lines"
import { StrataBar } from "@/components/product/strata-bar"
import { illustrations, preview, showcase } from "@/features/landing/content"

/** Account layers, darkest at the base like the dashboard's strata. */
const LAYERS = ["bg-brand-900", "bg-brand-700", "bg-brand-500", "bg-lichen"]

const label = "font-mono text-eyebrow text-muted-foreground uppercase"

/**
 * Static, decorative brief: the agent's morning note and a proposed
 * rebalance, beside the portfolio as strata. One image for assistive tech.
 */
export function ProductShowcase() {
  const { order } = preview
  return (
    <div
      aria-label="Simulated preview: Rocca suggests rebalancing an oversized NVDA position and waits for your approval."
      role="img"
      className="grid gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-[1.4fr_1fr]"
    >
      <div className="grid content-start gap-6 bg-card p-5 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <p className={`flex items-center gap-2 ${label}`}>
            <BrandMark className="size-5" />
            <span className="text-foreground">{showcase.author}</span>·{" "}
            {showcase.time}
          </p>
          <span className="rounded-sm border px-1.5 py-0.5 font-mono text-xs text-muted-foreground uppercase">
            {preview.label}
          </span>
        </div>

        <div className="grid gap-3 border-l-2 border-brand pl-4">
          {preview.messages.map((message) => (
            <p key={message} className="text-base leading-relaxed text-pretty">
              {message}
            </p>
          ))}
        </div>

        <div className="grid gap-3 border-t pt-4">
          <p className={label}>{order.title}</p>
          <OrderLines lines={order.lines} />
          {/* The amount never wraps; the explanation can. */}
          <p className="flex items-start gap-1.5 text-xs">
            <ReceiptIcon
              className="mt-px size-3.5 shrink-0 text-brand"
              aria-hidden
            />
            <span className="shrink-0 font-semibold whitespace-nowrap text-brand">
              {order.taxSmart.estimate}
            </span>
            <span className="text-pretty text-muted-foreground">
              in your {order.taxSmart.account} {order.taxSmart.comparison}
            </span>
          </p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-primary text-sm font-medium text-primary-foreground">
              <CheckIcon className="size-4" aria-hidden />
              {order.approve}
            </span>
            <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border text-sm font-medium text-muted-foreground">
              <XIcon className="size-4" aria-hidden />
              {order.dismiss}
            </span>
          </div>
        </div>
      </div>

      <div className="grid content-between gap-8 bg-card p-5 sm:p-8">
        <div className="grid gap-2">
          <p className={label}>{showcase.totalLabel}</p>
          <p className="text-4xl tracking-[-0.03em] tabular-nums sm:text-5xl">
            {preview.portfolio.value}
          </p>
          <p className="text-sm font-medium text-gain">
            {preview.portfolio.change}
          </p>
        </div>
        <div className="grid gap-4">
          <p className={label}>{showcase.byAccount}</p>
          <StrataBar
            className="h-24"
            segments={illustrations.accounts.map((account, index) => ({
              key: account.name,
              share: account.share / 100,
              className: LAYERS[index] ?? "bg-brand-300",
            }))}
          />
          <ul className="grid divide-y border-y text-sm">
            {illustrations.accounts.map((account, index) => (
              <li
                key={account.name}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`size-2.5 rounded-[2px] ${LAYERS[index] ?? "bg-brand-300"}`}
                  />
                  {account.name}
                </span>
                <span className="tabular-nums">{account.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
