import { type Cents, formatMoneyParts } from "@/lib/money"
import { cn } from "@/lib/utils"

/**
 * An amount where the dollars lead: the cents are set smaller and lighter, so
 * a large figure reads at a glance without losing precision. Size it with a
 * text class (e.g. `text-display`); the cents scale with it but never drop
 * below 12px. Meant for headline amounts; rows use plain `formatMoney`.
 */
export function Money({
  cents,
  currency,
  className,
}: {
  cents: Cents
  currency: string
  className?: string
}) {
  const { whole, fraction } = formatMoneyParts(cents, currency)
  return (
    <span className={cn("tabular-nums", className)}>
      {whole}
      {fraction && (
        <span className="text-[max(0.5em,0.75rem)] tracking-normal text-muted-foreground">
          {fraction}
        </span>
      )}
    </span>
  )
}
