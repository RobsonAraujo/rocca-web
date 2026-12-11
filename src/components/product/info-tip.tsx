"use client"

import { InfoIcon } from "lucide-react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/**
 * An (i) next to a term that explains it in one plain sentence. A popover
 * rather than a tooltip: it opens on hover and on tap, since tooltips never
 * open on a phone. The hit area is 44px even though the icon is small.
 */
export function InfoTip({
  label,
  children,
  className,
}: {
  /** What the button explains, e.g. "What's an ETF?". */
  label: string
  children: React.ReactNode
  /** For the icon's colors, e.g. on a dark surface. */
  className?: string
}) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={150}
        aria-label={label}
        className={cn(
          "relative inline-grid size-5 shrink-0 place-items-center rounded-full align-middle text-muted-foreground transition-colors after:absolute after:-inset-3 hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none data-popup-open:text-brand",
          className,
        )}
      >
        <InfoIcon className="size-4" aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="w-64 rounded-xl p-3 text-sm leading-relaxed"
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}
