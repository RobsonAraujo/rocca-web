import type { CSSProperties } from "react"

import { BrandMark } from "@/components/layout/logo"
import { Badge } from "@/components/ui/badge"
import type { AiTierStatus } from "@/features/rebalance"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"
import { firstName as firstNameOf } from "../first-name"

import { AiAccessProvider, AiBetaBadge, AiPermissionRow } from "./ai-access"
import { GuideChat } from "./guide-chat"

const copy = dashboardContent.guide

/**
 * Where the agent talks to the user: a Forest card beside the portfolio,
 * the one place Rocca speaks in its own voice, drawn like a chat screen.
 * It says what mode it's in and lists what it's allowed to do, AI
 * included: a beta switch, off by default. With AI on, questions get
 * answers worded by the AI from the engine's numbers.
 */
export function RoccaGuide({
  name = null,
  aiOn = false,
  aiTier = "unknown",
  available = false,
}: {
  name?: string | null
  /** Whether this user turned AI answers on (read on the server). */
  aiOn?: boolean
  aiTier?: AiTierStatus
  /** Whether the engine is configured on this server. */
  available?: boolean
}) {
  return (
    <section
      aria-label={copy.title}
      className="grid animate-rise gap-5 rounded-xl bg-forest p-5 text-forest-foreground sm:p-6"
      style={{ "--i": 2 } as CSSProperties}
    >
      <AiAccessProvider initial={aiOn}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2.5 font-mono text-eyebrow uppercase">
            <BrandMark className="size-5 text-lichen" />
            {copy.title}
          </p>
          <div className="flex items-center gap-2">
            <AiBetaBadge />
            <Badge
              aria-label={copy.modeLabel}
              className="h-6 gap-2 bg-lichen/15 px-2.5 font-mono text-lichen uppercase"
            >
              <span aria-hidden className="size-1.5 rounded-full bg-lichen" />
              {copy.mode}
            </Badge>
          </div>
        </div>

        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance">
          {copy.greeting}
        </h2>

        <Permissions />

        <GuideChat
          firstName={firstNameOf(name)}
          aiTier={aiTier}
          available={available}
        />
      </AiAccessProvider>
    </section>
  )
}

/**
 * The agent's permissions as a ruled list: the action in mono, what it
 * covers, and whether it's on. Reading is on; AI is the user's switch.
 */
function Permissions() {
  const { label, on, off, rows } = copy.permissions
  return (
    <ul
      aria-label={label}
      className="grid border-y border-forest-foreground/15 text-sm"
    >
      {rows.map((row) => (
        <li
          key={row.action}
          className="flex items-center gap-3 border-t border-forest-foreground/15 py-2 first:border-t-0"
        >
          <span className="w-12 shrink-0 font-mono text-eyebrow text-forest-muted uppercase">
            {row.action}
          </span>
          <span className="min-w-0 flex-1 truncate">{row.what}</span>
          <span
            className={cn(
              "flex shrink-0 items-center gap-1.5 font-mono text-eyebrow uppercase",
              row.on ? "text-lichen" : "text-forest-muted",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full",
                row.on ? "bg-lichen" : "border border-forest-muted",
              )}
            />
            {row.on ? on : off}
          </span>
        </li>
      ))}
      <AiPermissionRow />
    </ul>
  )
}
