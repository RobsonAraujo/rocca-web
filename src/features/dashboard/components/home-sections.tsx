import "server-only"

import { getAiAccessForCurrentUser } from "@/features/account/server"
import {
  getEngineAiTier,
  getHomeCheckupForCurrentUser,
} from "@/features/rebalance/server"

import { HomeGuide } from "./home-guide"

/**
 * The home's path and check-up, with what they read per request: where the
 * user is (live), whether they turned AI on, and the engine's AI tier.
 * Render it inside <Suspense> with CheckupSkeleton: the check-up waits on
 * the brokerage and the engine. Nothing when brokerage is off here: the
 * portfolio section says so.
 *
 * 🚩 The check-up runs as the home opens (AUTO_CHECKUP): a demo exception
 * to SnapTrade rule 5 (docs/red-flags.md).
 */
export async function HomeGuideSection() {
  const [home, aiOn, aiTier] = await Promise.all([
    getHomeCheckupForCurrentUser(),
    getAiAccessForCurrentUser(),
    getEngineAiTier(),
  ])
  if (home.status === "unavailable") return null
  return <HomeGuide home={home} aiOn={aiOn} aiTier={aiTier} />
}
