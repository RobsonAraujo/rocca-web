import type { LucideIcon } from "lucide-react"

import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { type Tone, toneClasses } from "./tone"

/**
 * The header every product card shares: a small icon in its tone beside the
 * title (an h2, so cards are the page's sections), an optional line under
 * it and an optional action on the right. Kept compact on purpose: the
 * content, not the chrome, is what the card is for.
 */
export function IconCardHeader({
  icon: Icon,
  tone = "brand",
  title,
  titleId,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  tone?: Tone
  title: string
  /** For the card's `aria-labelledby`. */
  titleId?: string
  description?: React.ReactNode
  /** Right side, e.g. a link or a status badge. */
  action?: React.ReactNode
  className?: string
}) {
  return (
    <CardHeader
      className={cn("flex flex-wrap items-start gap-x-4 gap-y-3", className)}
    >
      {/* The basis lets a wide action drop below the title on a phone. */}
      <div className="grid min-w-0 flex-1 basis-40 gap-1">
        <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <Icon
            aria-hidden
            strokeWidth={2}
            className={cn("size-4 shrink-0", toneClasses[tone].text)}
          />
          <h2 id={titleId}>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </CardHeader>
  )
}
