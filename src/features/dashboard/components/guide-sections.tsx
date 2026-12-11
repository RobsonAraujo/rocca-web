import "server-only"

import {
  getAiAccessForCurrentUser,
  getCurrentAccount,
} from "@/features/account/server"
import {
  getEngineAiTier,
  isEngineConfigured,
} from "@/features/rebalance/server"

import { firstName } from "../first-name"

import { GuidePanel } from "./guide-dialog"

/**
 * The Ask Rocca dialog's content, with what it reads per request: the
 * user's name, whether they turned AI on, and the engine's AI tier.
 * Render it inside GuideDialog, behind <Suspense> with GuidePanelSkeleton.
 */
export async function GuideDialogSection() {
  const [account, aiOn, aiTier] = await Promise.all([
    getCurrentAccount(),
    getAiAccessForCurrentUser(),
    getEngineAiTier(),
  ])
  return (
    <GuidePanel
      firstName={firstName(account.fullName)}
      aiOn={aiOn}
      aiTier={aiTier}
      available={isEngineConfigured()}
    />
  )
}
