import { cva, type VariantProps } from "class-variance-authority"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Each idea in the dashboard has its own color, so people can tell them
 * apart at a glance (tokens live in globals.css):
 * - attention: something needs your action
 * - control: autonomy and rules (you decide how much Rocca does)
 * - learn: lessons and plain-English explanations
 * - brand: money and everything else
 */
export type Tone = "brand" | "attention" | "control" | "learn"

/** Full class names (Tailwind can't see dynamically built ones). */
export const toneClasses: Record<
  Tone,
  {
    tile: string
    ring: string
    text: string
    soft: string
    solid: string
    /** A tinted callout surface (notices); text on it keeps 4.5:1. */
    callout: string
  }
> = {
  brand: {
    // brand-50 rather than brand/10: the tint keeps the icon/text at 4.8:1.
    tile: "bg-brand-50 text-brand",
    ring: "ring-brand/20",
    text: "text-brand",
    soft: "bg-brand/[0.06]",
    solid: "bg-brand text-brand-foreground hover:bg-brand/90",
    callout: "bg-brand-50",
  },
  attention: {
    tile: "bg-attention/10 text-attention",
    ring: "ring-attention/30",
    text: "text-attention",
    soft: "bg-attention/[0.06]",
    solid: "bg-attention text-white hover:bg-attention/90",
    callout: "bg-attention/10",
  },
  control: {
    tile: "bg-control/10 text-control",
    ring: "ring-control/25",
    text: "text-control",
    soft: "bg-control/[0.06]",
    solid: "bg-control text-white hover:bg-control/90",
    callout: "bg-control/10",
  },
  learn: {
    tile: "bg-learn/10 text-learn",
    ring: "ring-learn/25",
    text: "text-learn",
    soft: "bg-learn/[0.06]",
    solid: "bg-learn text-white hover:bg-learn/90",
    callout: "bg-learn/10",
  },
}

const iconTileVariants = cva("grid shrink-0 place-items-center", {
  variants: {
    size: {
      // Rows and compact widgets.
      sm: "size-9 rounded-[0.625rem] [&>svg]:size-[1.125rem]",
      // Card and section headers.
      md: "size-11 rounded-xl [&>svg]:size-[1.375rem]",
      // Empty states and welcomes.
      lg: "size-16 rounded-2xl [&>svg]:size-8",
    },
  },
  defaultVariants: { size: "sm" },
})

/** Icon on a soft square of its tone: the identity mark of a widget. */
export function IconTile({
  icon: Icon,
  tone,
  size,
  className,
}: {
  icon: LucideIcon
  tone: Tone
  className?: string
} & VariantProps<typeof iconTileVariants>) {
  return (
    <span
      aria-hidden
      className={cn(
        iconTileVariants({ size }),
        toneClasses[tone].tile,
        className,
      )}
    >
      <Icon strokeWidth={1.75} />
    </span>
  )
}
