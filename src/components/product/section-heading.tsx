import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

import { Statement } from "./statement"

const titleVariants = cva("font-display", {
  variants: {
    size: {
      /** Landing sections. */
      lg: "max-w-[18ch] text-statement",
      /** App sections and sheets. */
      md: "text-section",
    },
  },
  defaultVariants: { size: "md" },
})

/**
 * A ruled section opener: a mono index and label on the rule, then a
 * two-tone serif title. The index ("01") is decorative; the heading carries
 * the meaning.
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  id,
  as = "h2",
  size,
  action,
  className,
}: {
  index?: string
  eyebrow: string
  title: string
  /** One quiet line under the title. */
  description?: string
  id?: string
  as?: "h1" | "h2" | "h3"
  /** A link or button on the right of the rule, e.g. "See all". */
  action?: React.ReactNode
  className?: string
} & VariantProps<typeof titleVariants>) {
  return (
    <div
      className={cn("grid gap-4 border-t border-foreground pt-3", className)}
    >
      <div className="flex min-h-6 items-center gap-3 font-mono text-eyebrow text-muted-foreground uppercase">
        {index && (
          <span aria-hidden className="text-foreground">
            {index}
          </span>
        )}
        <span>{eyebrow}</span>
        {action && <span className="ml-auto normal-case">{action}</span>}
      </div>
      <div className="grid gap-2">
        <Statement
          as={as}
          id={id}
          text={title}
          className={titleVariants({ size })}
        />
        {description && (
          <p className="max-w-prose text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}
