import { dashboardContent } from "../content"

const copy = dashboardContent.shell

/**
 * The agent's mode, always in view: a Lichen dot on Forest reads as "on",
 * and the label says what that means. Rocca is read-only today.
 */
export function ModeStatus() {
  return (
    <p className="flex items-center gap-2 font-mono text-eyebrow text-foreground uppercase">
      <span
        aria-hidden
        className="grid size-4 place-items-center rounded-full bg-forest"
      >
        <span className="size-1.5 rounded-full bg-lichen" />
      </span>
      {copy.mode}
      <span className="sr-only">: {copy.modeDescription}</span>
    </p>
  )
}
