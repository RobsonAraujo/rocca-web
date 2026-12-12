import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"

import { dashboardContent } from "../content"

const copy = dashboardContent.tomorrow

/**
 * 🚩 Static "where Rocca is going" for the demo: a closed accordion with a
 * short coming-soon list. See docs/red-flags.md, item 5.
 */
export function TomorrowRail() {
  return (
    <section
      aria-label={copy.label}
      className="border-t border-foreground pt-3"
    >
      <Accordion>
        <AccordionItem value="tomorrow" className="border-0">
          <AccordionTrigger className="items-center gap-3 py-2 hover:no-underline">
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-left">
              <span className="text-card-title">{copy.title}</span>
              <Badge variant="secondary">{copy.badge}</Badge>
            </span>
          </AccordionTrigger>
          <AccordionContent className="pb-1">
            <ul className="divide-y border-y">
              {copy.items.map((item) => (
                <li
                  key={item.title}
                  className="grid gap-1 py-3 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_auto] sm:items-baseline sm:gap-4"
                >
                  <span className="font-medium">{item.title}</span>
                  <span className="text-sm text-pretty text-muted-foreground">
                    {item.body}
                  </span>
                  <span className="font-mono text-eyebrow text-muted-foreground uppercase sm:justify-self-end">
                    {copy.badge}
                  </span>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}
