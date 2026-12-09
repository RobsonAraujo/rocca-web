import { cn } from "@/lib/utils"

/**
 * Layout primitives for the landing. Every block goes through the same
 * container and section rhythm, so all content shares one left edge and one
 * vertical cadence.
 */
export function Container({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    />
  )
}

export function Section({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      // scroll-mt matches the sticky header height (h-14).
      className={cn("scroll-mt-14 py-20 sm:py-28", className)}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  )
}

/** Visible keyboard focus for plain links (header, footer, logo). */
export const focusRing =
  "rounded-sm outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

/** A small rounded label over a section or the hero, like an app chip. */
export const chip =
  "inline-flex h-8 items-center gap-2 rounded-full bg-card px-3.5 text-sm font-medium ring-1 ring-foreground/10"

/** Entrance order for `animate-rise`, 60ms apart. */
export const rise = (order: number) => ({ "--i": order }) as React.CSSProperties
