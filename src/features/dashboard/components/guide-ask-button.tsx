"use client"

import { BrandMark } from "@/components/layout/logo"
import { Button } from "@/components/ui/button"
import { DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import { useGuide } from "./guide-provider"

/**
 * Opens Ask Rocca on a new conversation with `question` waiting in the
 * field. Nothing is sent until the user does: an answer reads their
 * holdings with AI (beta), which only they can start.
 */
export function GuideAskButton({
  question,
  className,
  children,
}: {
  question: string
  className?: string
  children: React.ReactNode
}) {
  const { handle, conversations } = useGuide()

  function start() {
    conversations.newChat()
    conversations.setDraft(question)
  }

  return (
    <DialogTrigger
      handle={handle}
      onClick={start}
      render={
        <Button
          variant="outline"
          size="lg"
          className={cn("h-11 w-full", className)}
        />
      }
    >
      <BrandMark className="size-4" />
      {children}
    </DialogTrigger>
  )
}
