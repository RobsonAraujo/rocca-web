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

type SectionProps = React.ComponentProps<"section"> & {
  /** `muted` sets the section on a soft band to separate it from neighbors. */
  tone?: "default" | "muted"
}

export function Section({
  tone = "default",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        // scroll-mt matches the sticky header height (h-14).
        "scroll-mt-14 py-20 sm:py-28",
        tone === "muted" && "bg-canvas",
        className,
      )}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  )
}

/** Visible keyboard focus for plain links (header, footer, logo). */
export const focusRing =
  "rounded-sm outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

/** Quiet navigation link used in the header and footer. */
export const navLinkClass = cn(
  "text-muted-foreground transition-colors duration-300 ease-out-quint hover:text-foreground",
  focusRing,
)

/** Two-digit index for numbered rows and cells: 0 → "01". */
export const indexLabel = (position: number) =>
  String(position + 1).padStart(2, "0")

/** Entrance order for `animate-rise`, 70ms apart. */
export const rise = (order: number) => ({ "--i": order }) as React.CSSProperties
