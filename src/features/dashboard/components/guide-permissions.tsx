"use client"

import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"

import { AiPermissionRow } from "./ai-access"

const copy = dashboardContent.guide

/**
 * The agent's permissions as a ruled list: the action in mono, what it
 * covers, and whether it's on. Reading is on; AI is the user's switch.
 */
export function GuidePermissions() {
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
