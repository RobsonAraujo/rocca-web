import { ReceiptIcon } from "lucide-react"

import { toneClasses } from "@/components/product/tone"
import { illustrations, preview, showcase } from "@/features/landing/content"
import { cn } from "@/lib/utils"

/** One fill per account, shared by the phone's bar and the account tile. */
export const ACCOUNT_FILLS = [
  "bg-brand-600",
  "bg-brand-400",
  "bg-brand-200",
  "bg-foreground",
] as const

export const accountFill = (index: number) =>
  ACCOUNT_FILLS[index] ?? "bg-brand-300"

const tile =
  "w-64 rounded-2xl bg-card p-4 text-left shadow-float ring-1 ring-foreground/10"

/** Floating beside the phone: every account and where it lives. */
export function AccountsTile({ className }: { className?: string }) {
  return (
    <div className={cn(tile, className)}>
      <p className="text-xs font-medium text-muted-foreground">
        {showcase.byAccount}
      </p>
      <ul className="mt-2 grid gap-2.5 text-sm">
        {illustrations.accounts.map((account, index) => (
          <li key={account.name} className="flex items-center gap-2.5">
            <span className={cn("size-2.5 rounded-full", accountFill(index))} />
            <span className="grid flex-1 leading-tight">
              <span className="font-medium">{account.name}</span>
              <span className="text-xs text-muted-foreground">
                {account.institution}
              </span>
            </span>
            <span className="font-medium tabular-nums">{account.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Floating beside the phone: the suggestion waiting for the user's OK. */
export function ApprovalTile({ className }: { className?: string }) {
  const { approval } = illustrations
  return (
    <div className={cn(tile, "w-60", className)}>
      <span
        className={cn(
          "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
          toneClasses.attention.tile,
        )}
      >
        <span className="size-1.5 rounded-full bg-attention" />
        {approval.status}
      </span>
      <p className="mt-3 text-base font-semibold tracking-tight">
        {approval.title}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{approval.detail}</p>
      <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-2 text-xs">
        <ReceiptIcon className="size-3.5 shrink-0 text-brand" />
        <span className="font-semibold text-brand">
          {preview.order.taxSmart.estimate}
        </span>
        <span className="text-muted-foreground">
          · {preview.order.taxSmart.account}
        </span>
      </p>
    </div>
  )
}
