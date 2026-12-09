import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

/**
 * The brand mark (docs/decisions/0006): a cairn drawn as three slabs, each
 * tilted against the one below, so it reads as balanced stones, as rock
 * strata and as a stacked allocation at once. "Rocca" means rock. Drawn in
 * `currentColor`: the brand green on light surfaces, Lichen on the dark
 * ones. Keep in sync with app/icon.svg and public/brand/rocca-mark.png.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden
      className={cn("size-7 shrink-0 text-brand", className)}
    >
      <rect
        x="3"
        y="21"
        width="26"
        height="7.5"
        rx="1.75"
        transform="rotate(-1.5 16 24.75)"
      />
      <rect
        x="6"
        y="12"
        width="19"
        height="6.75"
        rx="1.75"
        transform="rotate(2.5 15.5 15.4)"
      />
      <rect
        x="11.5"
        y="3.75"
        width="11"
        height="6.25"
        rx="1.75"
        transform="rotate(-4 17 6.9)"
      />
    </svg>
  )
}

/**
 * The mark plus the name: "rocca" in lowercase Geist extra bold, tightly
 * tracked, so the word reads as one solid block beside the slabs
 * (docs/decisions/0006). Lowercase is CSS only: the text stays "Rocca"
 * for screen readers.
 */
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
        "inline-flex items-center gap-2 text-xl leading-none font-extrabold tracking-[-0.06em] lowercase",
        className,
      )}
    >
      <BrandMark className={cn("size-6", markClassName)} />
      {siteConfig.name}
    </span>
  )
}
