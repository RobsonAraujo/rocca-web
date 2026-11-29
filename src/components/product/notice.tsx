import type { LucideIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

import { IconTile, type Tone, toneClasses } from "./tone"

/**
 * A calm, well-drawn message: an icon chip, a short title and a sentence,
 * on a soft tint of its tone. For risk, sync and connection states, which
 * should inform without alarming.
 *
 * `role` is opt-in: pass "status" for live progress or "alert" for a
 * failure the user should hear about. Most notices need neither.
 */
export function Notice({
  tone,
  icon,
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
        "flex flex-col gap-3 rounded-xl border-transparent px-4 py-3.5 sm:flex-row sm:items-center",
        toneClasses[tone].soft,
        className,
      )}
    >
      <div className="flex flex-1 items-start gap-3">
        <IconTile
          icon={icon}
          tone={tone}
          className={cn("bg-card", busy && "[&>svg]:animate-spin")}
        />
        <div className="grid flex-1 gap-0.5 pt-px">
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
