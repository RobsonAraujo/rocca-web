import "server-only"

import { getAiAccessForCurrentUser } from "@/features/account/server"
import {
  getEngineAiTier,
  isEngineConfigured,
} from "@/features/rebalance/server"

import { RoccaGuide } from "./rocca-guide"

/**
 * Ask Rocca with what it reads per request: whether this user turned AI
 * on, and the engine's AI tier. Render it inside <Suspense> with
 * RoccaGuideSkeleton, so the rest of the dashboard doesn't wait for it.
 */
export async function RoccaGuideSection({ name }: { name: string | null }) {
  const [aiOn, aiTier] = await Promise.all([
    getAiAccessForCurrentUser(),
    getEngineAiTier(),
  ])
  return (
    <RoccaGuide
      name={name}
      aiOn={aiOn}
      aiTier={aiTier}
      available={isEngineConfigured()}
    />
  )
}
