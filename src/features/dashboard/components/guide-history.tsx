"use client"

import { Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"
import { isAnswering } from "../conversation"

import { quiet } from "./guide-composer"
import { useGuide } from "./guide-provider"

const copy = dashboardContent.guide.history

/**
 * The conversations of this tab, newest first: pick one to open it, or
 * delete it. A note says plainly why they don't survive a reload. A
 * sidebar on wide screens; on phones it takes the chat's place until a
 * conversation is picked (`onPick`).
 */
export function GuideHistory({
  onPick,
  className,
}: {
  onPick: () => void
  className?: string
}) {
  const { list, activeId, select, remove } = useGuide().conversations
  return (
    <nav
      aria-label={copy.label}
      className={cn("flex min-h-0 flex-col gap-3 py-4", className)}
    >
      <p className="px-5 font-mono text-eyebrow text-forest-muted uppercase">
        {copy.label}
      </p>

      {list.length === 0 ? (
        <p className="px-5 text-sm text-forest-muted">{copy.empty}</p>
      ) : (
        <ul className="grid min-h-0 content-start gap-0.5 overflow-y-auto overscroll-contain px-3">
          {list.map((conversation) => {
            const current = conversation.id === activeId
            return (
              <li
                key={conversation.id}
                className={cn(
                  "flex items-center gap-1 rounded-lg transition-colors hover:bg-forest-foreground/5",
                  current &&
                    "bg-forest-foreground/10 hover:bg-forest-foreground/10",
                )}
              >
                <button
                  type="button"
                  aria-current={current ? "true" : undefined}
                  onClick={() => {
                    select(conversation.id)
                    onPick()
                  }}
                  className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left text-sm text-forest-foreground/85 outline-none focus-visible:ring-3 focus-visible:ring-lichen/50 aria-[current=true]:text-forest-foreground"
                >
                  <span className="truncate">{conversation.title}</span>
                  {isAnswering(conversation.turns) && (
                    <span className="flex shrink-0 items-center">
                      <span
                        aria-hidden
                        className="size-1.5 animate-pulse rounded-full bg-lichen"
                      />
                      <span className="sr-only">{copy.answering}</span>
                    </span>
                  )}
                </button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={copy.remove(conversation.title)}
                  onClick={() => remove(conversation.id)}
                  className={cn(quiet, "shrink-0")}
                >
                  <Trash2Icon aria-hidden />
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-auto px-5 text-xs leading-relaxed text-forest-muted">
        {copy.note}
      </p>
    </nav>
  )
}
