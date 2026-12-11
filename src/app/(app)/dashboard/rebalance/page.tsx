import type { Metadata } from "next"

import { rebalanceContent } from "@/features/rebalance"
import { RebalancePage } from "@/features/rebalance/server"

export const metadata: Metadata = { title: rebalanceContent.metadataTitle }

// Reads the session, the plan and the accounts, so it streams in behind
// ./loading.tsx. The proposal itself only runs when the user asks.
export default function RebalanceRoute() {
  return <RebalancePage />
}
