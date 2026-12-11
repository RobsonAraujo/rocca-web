"use client"

import { useRouter } from "next/navigation"
import { createContext, useContext, useState, useTransition } from "react"
import { toast } from "sonner"

import { InfoTip } from "@/components/product/info-tip"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { setAiAccessAction } from "@/features/account"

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
 * The AI row of "What Rocca can do": a switch, off by default, and an (i)
 * that says plainly it's a beta test pending SnapTrade's approval.
 */
export function AiPermissionRow() {
  const { enabled, pending, setEnabled } = useAiAccess()
  const row = copy.permissions.ai
  return (
    <li className="flex items-center gap-3 border-t border-forest-foreground/15 py-2">
      <span className="w-12 shrink-0 font-mono text-eyebrow text-forest-muted uppercase">
        {row.action}
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1">
        <span className="truncate">{row.what}</span>
        <InfoTip
          label={row.infoLabel}
          className="text-forest-muted hover:text-lichen data-popup-open:text-lichen"
        >
          {row.info}
        </InfoTip>
      </span>
      <Switch
        checked={enabled}
        onCheckedChange={setEnabled}
        disabled={pending}
        aria-label={row.switchLabel}
        className="data-checked:bg-lichen data-unchecked:bg-forest-foreground/25"
      />
    </li>
  )
}

/** A reminder in the card's header while AI answers are on: it's a test. */
export function AiBetaBadge() {
  const { enabled } = useAiAccess()
  if (!enabled) return null
  return (
    <Badge className="h-6 border border-lichen/40 bg-transparent px-2.5 font-mono text-lichen uppercase">
      {copy.betaBadge}
    </Badge>
  )
}
