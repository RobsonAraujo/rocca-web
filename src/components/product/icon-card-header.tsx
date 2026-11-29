import type { LucideIcon } from "lucide-react"

import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import { IconTile, type Tone } from "./tone"

/**
 * The header every product card shares: an icon chip in its tone, the title
 * (an h2, so cards are the page's sections) and an optional line under it.
 */
export function IconCardHeader({
  icon,
  tone = "brand",
  title,
  titleId,
  description,
  action,
}: {
  icon: LucideIcon
  tone?: Tone
  title: string
  /** For the card's `aria-labelledby`. */
  titleId?: string
  description?: React.ReactNode
  /** Right side, e.g. a status badge. */
  action?: React.ReactNode
}) {
  return (
    <CardHeader className="flex items-center gap-3">
      <IconTile icon={icon} tone={tone} size="md" />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <CardTitle>
          <h2 id={titleId}>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </CardHeader>
  )
}
