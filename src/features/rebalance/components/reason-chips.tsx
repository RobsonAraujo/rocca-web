import { InfoTip } from "@/components/product/info-tip"
import { toneClasses } from "@/components/product/tone"
import { cn } from "@/lib/utils"

import { reasonContent } from "../content"
import type { ReasonCode } from "../types"

/** Why the model trades a holding, as short tinted labels in plain words. */
export function ReasonChips({
  reasons,
  explain = false,
}: {
  reasons: readonly ReasonCode[]
  /** Adds an (i) per reason with its one-sentence explanation. */
  explain?: boolean
}) {
  if (reasons.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {reasons.map((code) => {
        const reason = reasonContent[code]
        return (
          <li
            key={code}
            className={cn(
              "inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium",
              toneClasses[reason.tone].tile,
            )}
          >
            {reason.label}
            {explain && (
              <InfoTip label={`Why "${reason.label}"?`}>
                {reason.explain}
              </InfoTip>
            )}
          </li>
        )
      })}
    </ul>
  )
}
