import type { Metadata } from "next"
import { Suspense } from "react"

import { getCurrentAccount } from "@/features/account/server"
import { ConnectResultToast, PortfolioSkeleton } from "@/features/brokerage"
import { PortfolioSection } from "@/features/brokerage/server"
import { dashboardContent, DashboardHome } from "@/features/dashboard"
import { HomeGuideSection } from "@/features/dashboard/server"
import { CheckupSkeleton } from "@/features/rebalance"

export const metadata: Metadata = { title: dashboardContent.metadataTitle }

// Reads the session, so it streams in behind ./loading.tsx. The path and
// check-up and the portfolio each wait on the brokerage (read once between
// them), so each streams in behind its own boundary; only the portfolio
// reads searchParams. With no brokerage yet, the path shows the way, so the
// empty portfolio leaves out its own steps.
export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const account = await getCurrentAccount()
  return (
    <DashboardHome
      name={account.fullName}
      guide={
        <Suspense fallback={<CheckupSkeleton />}>
          <HomeGuideSection />
        </Suspense>
      }
    >
      <ConnectResultToast />
      <Suspense fallback={<PortfolioSkeleton />}>
        <PortfolioSection searchParams={searchParams} emptySteps={false} />
      </Suspense>
    </DashboardHome>
  )
}
