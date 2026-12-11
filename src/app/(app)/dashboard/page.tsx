import type { Metadata } from "next"
import { Suspense } from "react"

import { getCurrentAccount } from "@/features/account/server"
import { ConnectResultToast, PortfolioSkeleton } from "@/features/brokerage"
import { PortfolioSection } from "@/features/brokerage/server"
import {
  dashboardContent,
  DashboardHome,
  GuideEntrySkeleton,
} from "@/features/dashboard"
import { GuideEntrySection } from "@/features/dashboard/server"

export const metadata: Metadata = { title: dashboardContent.metadataTitle }

// Reads the session, so it streams in behind ./loading.tsx. The portfolio
// waits on the brokerage, so it streams in behind its own boundary (the only
// place that reads searchParams). The Ask Rocca card reads the AI switch per
// request (never cached), so it has its own boundary too.
export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const account = await getCurrentAccount()
  return (
    <DashboardHome
      name={account.fullName}
      aside={
        <Suspense fallback={<GuideEntrySkeleton />}>
          <GuideEntrySection />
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
