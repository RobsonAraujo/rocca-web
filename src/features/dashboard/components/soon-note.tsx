import { LandmarkIcon, type LucideIcon, SmartphoneIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"

import { dashboardContent } from "../content"

const copy = dashboardContent.soon

const ITEMS: readonly { Icon: LucideIcon; text: string }[] = [
  { Icon: SmartphoneIcon, text: copy.phone },
  { Icon: LandmarkIcon, text: copy.bank },
]

/** Quiet lines about what's next, in the path's place once it's done. */
export function SoonNote() {
  return (
    <ul aria-label={copy.label} className="grid gap-1.5">
      {ITEMS.map(({ Icon, text }) => (
        <li
          key={text}
          className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Icon aria-hidden className="size-4 shrink-0" />
          <Badge variant="secondary">{copy.badge}</Badge>
          {text}
        </li>
      ))}
    </ul>
  )
}
