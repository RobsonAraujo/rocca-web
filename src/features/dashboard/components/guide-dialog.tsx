"use client"

import { HistoryIcon, SquarePenIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { BrandMark } from "@/components/layout/logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import type { AiTierStatus } from "@/features/rebalance"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"

import { AiAccessProvider, AiBetaBadge } from "./ai-access"
import { GuideChat } from "./guide-chat"
import { quiet } from "./guide-composer"
import { GuideHistory } from "./guide-history"
import { useGuide } from "./guide-provider"

const copy = dashboardContent.guide

/**
 * Ask Rocca's window, opened from any page (the floating button, the
 * phone's "Ask" tab, the Overview card). It takes the whole screen, like
 * a chat app; Forest, the one place Rocca speaks in its own voice. The
 * content streams in as `children` (GuidePanel), since it depends on the
 * user; the window itself is always there to open.
 */
export function GuideDialog({ children }: { children: React.ReactNode }) {
  const { handle, composer } = useGuide()
  return (
    <Dialog handle={handle}>
      <DialogContent
        showCloseButton={false}
        // Straight to the question field, except on touch, where the
        // keyboard would cover the starters.
        initialFocus={(type) => {
          const field = composer.current
          return type !== "touch" && field && !field.disabled ? field : true
        }}
        className="inset-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none bg-forest p-0 text-forest-foreground ring-0 sm:max-w-none"
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}

/**
 * What the dialog shows: its header, the conversations of this tab and
 * the open one, with the user's AI switch and name read on the server.
 * The list is a sidebar on wide screens; on smaller ones "History" swaps
 * it in for the chat.
 */
export function GuidePanel({
  firstName,
  aiOn,
  aiTier,
  available,
}: {
  firstName: string | null
  /** Whether this user turned AI answers on (read on the server). */
  aiOn: boolean
  aiTier: AiTierStatus
  /** Whether the engine is configured on this server. */
  available: boolean
}) {
  const [showHistory, setShowHistory] = useState(false)
  return (
    <AiAccessProvider initial={aiOn}>
      <GuideHeader>
        <AiBetaBadge />
        <Badge
          aria-label={copy.modeLabel}
          className="h-6 gap-2 bg-lichen/15 px-2.5 font-mono text-lichen uppercase max-sm:hidden"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-lichen" />
          {copy.mode}
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={showHistory}
          onClick={() => setShowHistory(!showHistory)}
          className={cn(
            "px-2 lg:hidden",
            quiet,
            showHistory && "bg-forest-foreground/10 text-forest-foreground",
          )}
        >
          <HistoryIcon aria-hidden />
          <span className="max-sm:sr-only">{copy.history.show}</span>
        </Button>
        <NewChatButton onDone={() => setShowHistory(false)} />
      </GuideHeader>

      <div className="flex min-h-0 flex-1">
        <GuideHistory
          onPick={() => setShowHistory(false)}
          className={cn(
            "w-72 shrink-0 border-r border-forest-foreground/10 max-lg:hidden",
            showHistory && "max-lg:flex max-lg:w-full max-lg:border-r-0",
          )}
        />
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col",
            showHistory && "max-lg:hidden",
          )}
        >
          <GuideChat
            firstName={firstName}
            aiTier={aiTier}
            available={available}
          />
        </div>
      </div>
    </AiAccessProvider>
  )
}

/** The dialog while the user's AI switch loads. */
export function GuidePanelSkeleton() {
  return (
    <>
      <GuideHeader />
      <div
        aria-busy="true"
        className="mx-auto grid w-full max-w-3xl content-start gap-4 px-4 py-5 sm:px-6"
      >
        <span className="sr-only">{copy.loading}</span>
        <Skeleton className="h-16 w-full bg-forest-foreground/10" />
        <Skeleton className="h-36 w-full bg-forest-foreground/10" />
        <Skeleton className="h-24 w-full bg-forest-foreground/10" />
      </div>
    </>
  )
}

/** The brand and title, then `children` (badges, actions), then Close. */
function GuideHeader({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-forest-foreground/10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-5">
      <DialogTitle className="mr-auto flex items-center gap-2.5 font-mono text-eyebrow font-normal text-forest-foreground uppercase">
        <BrandMark className="size-5 text-lichen" />
        {copy.title}
      </DialogTitle>
      {children}
      <DialogClose
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={copy.close}
            className={quiet}
          />
        }
      >
        <XIcon aria-hidden />
      </DialogClose>
    </div>
  )
}

/** Opens a new conversation; the current one stays in the list. */
function NewChatButton({ onDone }: { onDone: () => void }) {
  const { activeId, newChat } = useGuide().conversations
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={activeId === null}
      onClick={() => {
        newChat()
        onDone()
      }}
      className={cn("px-2", quiet, "disabled:opacity-50")}
    >
      <SquarePenIcon aria-hidden />
      <span className="max-sm:sr-only">{copy.newChat}</span>
    </Button>
  )
}
