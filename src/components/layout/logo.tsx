import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

/**
 * Brand mark: three balanced stones (a cairn). "Rocca" means rock, and a
 * balanced stack stands for a well-balanced portfolio. Drawn in `currentColor`
 * so it follows the brand token of whichever layout renders it.
 * Keep in sync with app/icon.svg (the favicon).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden
      className={cn("size-7 shrink-0 text-brand", className)}
    >
      <ellipse cx="16" cy="24.5" rx="13" ry="5" />
      <ellipse
        cx="15.25"
        cy="14.25"
        rx="9.5"
        ry="4"
        transform="rotate(-5 15.25 14.25)"
      />
      <ellipse cx="16.75" cy="5.75" rx="5.5" ry="3.25" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-lg font-semibold tracking-tight",
        className,
      )}
    >
      <LogoMark />
      {siteConfig.name}
    </span>
  )
}

/**
 * The production mark (docs/decisions/0006): an app icon. A green tile with
 * a cairn of three flat stones, smaller toward the top: "Rocca" means rock,
 * and a balanced stack stands for a balanced portfolio. The tile follows
 * `currentColor` (the brand token by default); the stones are always the
 * brand foreground. Production uses this pair; Logo and LogoMark stay for
 * the demo until it is removed. Keep in sync with app/icon.svg and
 * public/brand/rocca-mark.png.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={cn("size-7 shrink-0 text-brand", className)}
    >
      <rect width="32" height="32" rx="7.5" fill="currentColor" />
      <g className="fill-brand-foreground">
        <ellipse cx="16" cy="21.9" rx="10.2" ry="3.3" />
        <ellipse
          cx="15.2"
          cy="14.9"
          rx="7.4"
          ry="2.6"
          transform="rotate(-5 15.2 14.9)"
        />
        <ellipse
          cx="16.8"
          cy="9.1"
          rx="4.8"
          ry="2.2"
          transform="rotate(6 16.8 9.1)"
        />
      </g>
    </svg>
  )
}

/** The app icon plus the name, set in the interface's own sans. */
export function BrandLogo({
  className,
  markClassName,
}: {
  className?: string
  markClassName?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xl leading-none font-semibold tracking-[-0.035em]",
        className,
      )}
    >
      <BrandMark className={markClassName} />
      {siteConfig.name}
    </span>
  )
}
