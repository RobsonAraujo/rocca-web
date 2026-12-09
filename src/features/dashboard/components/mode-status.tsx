import { dashboardContent } from "../content"

const copy = dashboardContent.shell

/**
 * The agent's mode, always in view: a chip with a live green dot, and the
 * label says what that means. Rocca is read-only today.
 */
export function ModeStatus() {
  return (
    <p className="flex h-8 items-center gap-2 rounded-full border bg-card px-3 text-xs font-medium text-foreground">
      <span
        aria-hidden
        className="size-2 rounded-full bg-primary ring-4 ring-primary/15"
      />
      {copy.mode}
      <span className="sr-only">: {copy.modeDescription}</span>
    </p>
  )
}
