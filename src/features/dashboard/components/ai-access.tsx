"use client"

import { useRouter } from "next/navigation"
import { createContext, useContext, useState, useTransition } from "react"
import { toast } from "sonner"

import { InfoTip } from "@/components/product/info-tip"
import { Switch } from "@/components/ui/switch"
import { setAiAccessAction } from "@/features/account"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"

const copy = dashboardContent.guide

type AiAccess = {
  enabled: boolean
  pending: boolean
  setEnabled: (enabled: boolean) => void
}

const AiAccessContext = createContext<AiAccess | null>(null)

/**
 * Whether this user turned AI answers on, shared by the switch and the
 * chat. The switch flips at once and rolls back if the server refuses; the
 * server checks it again on every question. Once saved, the page refreshes
 * its server data, so what else reads the switch (the Overview card,
 * Rocca's take) follows without a reload.
 */
export function AiAccessProvider({
  initial,
  children,
}: {
  initial: boolean
  children: React.ReactNode
}) {
  const [enabled, setLocal] = useState(initial)
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  function setEnabled(next: boolean) {
    const previous = enabled
    setLocal(next)
    startTransition(async () => {
      const result = await setAiAccessAction(next)
      if (result.status === "ok") {
        toast.success(next ? copy.turnedOn : copy.turnedOff)
        router.refresh()
      } else {
        setLocal(previous)
        toast.error(copy.switchFailed)
      }
    })
  }

  return (
    <AiAccessContext value={{ enabled, pending, setEnabled }}>
      {children}
    </AiAccessContext>
  )
}

export function useAiAccess(): AiAccess {
  const access = useContext(AiAccessContext)
  if (!access) throw new Error("useAiAccess needs an AiAccessProvider")
  return access
}

/**
 * The AI answers switch, pinned in the chat's header: off by default, with
 * an (i) that says plainly it's a beta test pending SnapTrade's approval.
 */
export function AiSwitch() {
  const { enabled, pending, setEnabled } = useAiAccess()
  const ai = copy.permissions.ai
  return (
    <div className="flex items-center gap-1.5">
      <span
        aria-hidden
        className={cn(
          "font-mono text-eyebrow uppercase",
          enabled ? "text-lichen" : "text-forest-muted",
        )}
      >
        {ai.label}
      </span>
      <InfoTip
        label={ai.infoLabel}
        className="text-forest-muted hover:text-lichen data-popup-open:text-lichen"
      >
        {ai.info}
      </InfoTip>
      <Switch
        checked={enabled}
        onCheckedChange={setEnabled}
        disabled={pending}
        aria-label={ai.switchLabel}
        className="data-checked:bg-lichen data-unchecked:bg-forest-foreground/25"
      />
    </div>
  )
}
