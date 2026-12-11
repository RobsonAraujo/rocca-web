import type { Metadata } from "next"
import { Suspense } from "react"

import { getCurrentAccount } from "@/features/account/server"
import { ConnectResultToast, PortfolioSkeleton } from "@/features/brokerage"
import { PortfolioSection } from "@/features/brokerage/server"
import {
  dashboardContent,
  DashboardHome,
  RoccaGuideSkeleton,
} from "@/features/dashboard"
import { RoccaGuideSection } from "@/features/dashboard/server"

export const metadata: Metadata = { title: dashboardContent.metadataTitle }

// Reads the session, so it streams in behind ./loading.tsx. The portfolio
// waits on the brokerage, so it streams in behind its own boundary (the only
// place that reads searchParams). Ask Rocca reads the AI switch per request
// (never cached), so it has its own boundary too.
export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const account = await getCurrentAccount()
  return (
    <DashboardHome
      name={account.fullName}
      aside={
        <Suspense fallback={<RoccaGuideSkeleton />}>
          <RoccaGuideSection name={account.fullName} />
        </Suspense>
      }
    >
      <ConnectResultToast />
      <Suspense fallback={<PortfolioSkeleton />}>
        <PortfolioSection searchParams={searchParams} />
      </Suspense>
    </DashboardHome>
  )
}
