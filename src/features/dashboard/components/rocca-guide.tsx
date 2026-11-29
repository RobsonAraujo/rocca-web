import { CompassIcon, MessageCircleIcon } from "lucide-react"

import { IconCardHeader } from "@/components/product/icon-card-header"
import { toneClasses } from "@/components/product/tone"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"

const copy = dashboardContent.guide

/**
 * Where the agent talks to the user. Today it says what mode it's in and
 * what it can and can't do; suggestions arrive with the AI, on request.
 */
export function RoccaGuide() {
  return (
    <section aria-labelledby="rocca-guide-title">
      <Card>
        <IconCardHeader
          icon={CompassIcon}
          tone="control"
          title={copy.title}
          titleId="rocca-guide-title"
          action={
            <Badge
              aria-label={copy.modeLabel}
              className={cn("h-6 gap-1.5 px-2.5", toneClasses.control.tile)}
            >
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-control ring-3 ring-control/20"
              />
              {copy.mode}
            </Badge>
          }
        />
        <CardContent className="grid gap-1.5">
          <p className="text-sm leading-relaxed">{copy.body}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {copy.next}
          </p>
        </CardContent>
        <CardFooter className="justify-between gap-3 py-3.5">
          <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <MessageCircleIcon aria-hidden className="size-4" />
            {copy.ask}
          </span>
          <Badge variant="outline" className="text-muted-foreground">
            {copy.soon}
          </Badge>
        </CardFooter>
      </Card>
    </section>
  )
}
