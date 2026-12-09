import { splitLead } from "@/lib/text"
import { cn } from "@/lib/utils"

/**
 * Two-tone copy: the first sentence in ink, the rest a step quieter, so a
 * paragraph reads as a headline and its explanation. The text comes from
 * content files as one string; nothing is rewritten.
 */
export function Statement({
  text,
  as: Tag = "p",
  id,
  inverse = false,
  className,
}: {
  text: string
  as?: "p" | "h1" | "h2" | "h3"
  id?: string
  /** On Forest: the quiet part uses the Forest's muted text. */
  inverse?: boolean
  className?: string
}) {
  const { lead, rest } = splitLead(text)
  return (
    <Tag id={id} className={cn("text-balance", className)}>
      {lead}
      {rest && (
        <>
          {" "}
          <span
            className={inverse ? "text-forest-muted" : "text-muted-foreground"}
          >
            {rest}
          </span>
        </>
      )}
    </Tag>
  )
}
