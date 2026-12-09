import type { LucideIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

import { type Tone, toneClasses } from "./tone"

/**
 * A calm, well-drawn message: a layer of its tone's tint under a rule in
 * the tone's color, an icon, a short title and a sentence. For risk, sync
 * and connection states, which should inform without alarming.
 *
 * `role` is opt-in: pass "status" for live progress or "alert" for a
 * failure the user should hear about. Most notices need neither.
 */
export function Notice({
  tone,
  icon: Icon,
  busy = false,
  title,
  children,
  action,
  role,
  className,
}: {
  tone: Tone
  icon: LucideIcon
  /** Spins the icon, e.g. a loader while something syncs. */
  busy?: boolean
  title?: React.ReactNode
  children?: React.ReactNode
  /** A button or link at the end, e.g. "Refresh". */
  action?: React.ReactNode
  role?: "status" | "alert"
  className?: string
}) {
  return (
    <Alert
      role={role}
      className={cn(
        "flex flex-col gap-3 rounded-none border-0 border-t px-4 py-3.5 sm:flex-row sm:items-center",
        toneClasses[tone].soft,
        toneClasses[tone].rule,
        className,
      )}
    >
      <div className="flex flex-1 items-start gap-3">
        <Icon
          aria-hidden
          className={cn(
            "mt-0.5 size-4 shrink-0",
            toneClasses[tone].text,
            busy && "animate-spin",
          )}
        />
        <div className="grid flex-1 gap-0.5">
          {title && (
            <AlertTitle className="text-sm text-foreground">{title}</AlertTitle>
          )}
          {children && (
            <AlertDescription className="text-pretty">
              {children}
            </AlertDescription>
          )}
        </div>
      </div>
      {action && <div className="shrink-0 sm:ml-auto">{action}</div>}
    </Alert>
  )
}
