import type { Metadata } from "next"

import { planContent } from "@/features/rebalance"
import { PlanPage } from "@/features/rebalance/server"

export const metadata: Metadata = { title: planContent.metadataTitle }

// Reads the session and the saved plan, so it streams in behind ./loading.tsx.
export default function PlanRoute() {
  return <PlanPage />
}
