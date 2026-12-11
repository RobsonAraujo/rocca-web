"use client"

import { createContext, useContext, useRef, useState } from "react"

import { createDialogHandle } from "@/components/ui/dialog"

import {
  type GuideConversations,
  useGuideConversations,
} from "../hooks/use-guide-conversations"

type Guide = {
  /** Shared by the chat dialog and every button that opens it. */
  handle: ReturnType<typeof createDialogHandle>
  conversations: GuideConversations
  /** The question field, so the dialog can focus it when it opens. */
  composer: React.RefObject<HTMLTextAreaElement | null>
  close: () => void
}

const GuideContext = createContext<Guide | null>(null)

/**
 * Ask Rocca for the whole signed-in app. Mounted in the app layout, which
 * doesn't re-render on navigation, so conversations survive closing the
 * dialog and moving between pages (not a reload: they're never stored).
 * Holds no server data: what depends on the user (the AI switch, the
 * name) streams into the dialog itself.
 */
export function GuideProvider({ children }: { children: React.ReactNode }) {
  const [handle] = useState(() => createDialogHandle())
  const conversations = useGuideConversations()
  const composer = useRef<HTMLTextAreaElement>(null)

  return (
    <GuideContext
      value={{ handle, conversations, composer, close: () => handle.close() }}
    >
      {children}
    </GuideContext>
  )
}

export function useGuide(): Guide {
  const guide = useContext(GuideContext)
  if (!guide) throw new Error("useGuide needs a GuideProvider")
  return guide
}
