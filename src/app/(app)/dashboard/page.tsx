import type { Metadata } from "next"

import { getCurrentAccount } from "@/features/account/server"
import { dashboardContent, DashboardHome } from "@/features/dashboard"

export const metadata: Metadata = { title: dashboardContent.metadataTitle }

// Reads the session, so it streams in behind ./loading.tsx.
export default async function DashboardPage() {
  const account = await getCurrentAccount()
  return <DashboardHome name={account.fullName} />
}
