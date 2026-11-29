import type { Metadata } from "next"
import { Suspense } from "react"

import { getCurrentAccount } from "@/features/account/server"
import { ConnectResultToast, PortfolioSkeleton } from "@/features/brokerage"
import { PortfolioSection } from "@/features/brokerage/server"
import { dashboardContent, DashboardHome } from "@/features/dashboard"

export const metadata: Metadata = { title: dashboardContent.metadataTitle }

// Reads the session, so it streams in behind ./loading.tsx. The portfolio
// waits on the brokerage, so it streams in behind its own boundary.
export default async function DashboardPage() {
  const account = await getCurrentAccount()
  return (
    <DashboardHome name={account.fullName}>
      <ConnectResultToast />
      <Suspense fallback={<PortfolioSkeleton />}>
        <PortfolioSection />
      </Suspense>
    </DashboardHome>
  )
}
