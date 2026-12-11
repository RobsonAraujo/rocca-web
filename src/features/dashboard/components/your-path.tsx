import { StepMarker } from "@/components/product/step-marker"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"
import { type PathStep, pathIsOpen } from "../path"

const copy = dashboardContent.path

/**
 * The way through, always in view: four steps in a row, the current one
 * marked (and announced) as the step you're on. On a phone only its label
 * shows, so the row fits. `action` is that step's one button, when nothing
 * else on the page offers it. It's gone once the check-up has run: from
 * there the check-up card itself shows the move, so the path adds nothing.
 */
export function YourPath({
  steps,
  action,
}: {
  steps: readonly PathStep[]
  action?: React.ReactNode
}) {
  if (!pathIsOpen(steps)) return null
  return (
    <section aria-label={copy.label} className="grid gap-4">
      <ol className="flex items-center gap-2">
        {steps.map((step, index) => (
          <li
            key={step.id}
            aria-current={step.current ? "step" : undefined}
            className="flex min-w-0 flex-1 items-center gap-2 after:h-px after:min-w-3 after:flex-1 after:bg-border last:flex-none last:after:hidden"
          >
            <StepMarker
              index={index}
              done={step.done}
              className={cn(
                step.current &&
                  "bg-brand text-brand-foreground ring-2 ring-brand/30 ring-offset-2 ring-offset-canvas",
              )}
            />
            <span
              className={cn(
                "truncate text-sm",
                step.current
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground max-sm:sr-only",
              )}
            >
              {copy.steps[step.id]}
              {step.done && <span className="sr-only"> ({copy.done})</span>}
            </span>
          </li>
        ))}
      </ol>
      {action}
    </section>
  )
}
