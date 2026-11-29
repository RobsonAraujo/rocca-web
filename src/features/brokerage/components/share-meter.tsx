import { cn } from "@/lib/utils"

/**
 * A thin bar for one part of the whole (0 to 1), on a lighter track of the
 * same color. Decorative: the row beside it always prints the share. Cash is
 * neutral, since it isn't invested.
 */
export function ShareMeter({
  share,
  neutral = false,
  className,
}: {
  share: number | null
  neutral?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "block h-1.5 overflow-hidden rounded-full",
        neutral ? "bg-muted" : "bg-brand-100",
        className,
      )}
    >
      <span
        className={cn(
          "block h-full rounded-full",
          neutral ? "bg-muted-foreground/70" : "bg-brand",
        )}
        // A sliver stays visible, so a part under 1% isn't drawn as nothing.
        style={{ width: share ? `max(0.25rem, ${share * 100}%)` : 0 }}
      />
    </span>
  )
}
