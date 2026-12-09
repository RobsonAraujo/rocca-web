import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

import { Statement } from "./statement"

const headingVariants = cva("grid gap-3", {
  variants: {
    size: {
      /** Landing sections: a pill label over a large two-tone title. */
      lg: "",
      /** App sections: opened by an ink rule, like a ledger's. */
      md: "border-t border-foreground pt-3",
      /** Inside a card. */
      sm: "gap-1.5",
    },
    align: {
      start: "",
      center: "justify-items-center text-center",
    },
  },
  defaultVariants: { size: "md", align: "start" },
})

/** A small label over a group: mono, uppercase, quiet. */
export const eyebrowClass =
  "font-mono text-eyebrow text-muted-foreground uppercase"

const eyebrowVariants = cva("text-eyebrow uppercase", {
  variants: {
    size: {
      lg: "inline-flex h-7 w-fit items-center rounded-full border bg-card px-3 text-foreground",
      md: eyebrowClass,
      sm: eyebrowClass,
    },
  },
  defaultVariants: { size: "md" },
})

const titleVariants = cva("", {
  variants: {
    size: {
      lg: "max-w-[20ch] text-statement",
      md: "text-section",
      sm: "text-card-title",
    },
  },
  defaultVariants: { size: "md" },
})

/**
 * A section opener: a small label, then a two-tone title (the lead in ink,
 * the rest quieter) and an optional quiet line.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  as = "h2",
  size,
  align,
  action,
  className,
}: {
  eyebrow: string
  title: string
  /** One quiet line under the title. */
  description?: string
  id?: string
  as?: "h1" | "h2" | "h3"
  /** A link or button beside the title, e.g. "See all". */
  action?: React.ReactNode
  className?: string
} & VariantProps<typeof headingVariants>) {
  return (
    <div className={cn(headingVariants({ size, align }), className)}>
      <p className={eyebrowVariants({ size })}>{eyebrow}</p>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <Statement
          as={as}
          id={id}
          text={title}
          className={titleVariants({ size })}
        />
        {action}
      </div>
      {description && (
        <p className="max-w-prose text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}
