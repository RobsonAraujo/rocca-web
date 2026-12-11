"use client"

import { CopyIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

import { rebalanceContent } from "../content"
import { tradeListText } from "../format"
import type { Proposal } from "../types"

const copy = rebalanceContent.trades

/** Copies the trades as plain text, to place the orders at the broker. */
export function CopyTradeList({ proposal }: { proposal: Proposal }) {
  async function copyList() {
    try {
      await navigator.clipboard.writeText(tradeListText(proposal))
      toast.success(copy.copied)
    } catch {
      // Clipboard blocked (permissions, insecure origin): say how instead.
      toast.error(copy.copyFailed)
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={copyList}>
      <CopyIcon aria-hidden />
      {copy.copy}
    </Button>
  )
}
