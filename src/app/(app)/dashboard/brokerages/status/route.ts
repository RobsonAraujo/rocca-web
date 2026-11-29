import { handleBrokerageStatus } from "@/features/brokerage/server"

/** The dashboard polls this while it waits on SnapTrade. Needs a session. */
export async function GET() {
  return handleBrokerageStatus()
}
