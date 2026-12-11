import { handleProposalRun } from "@/features/rebalance/server"

// The engine can take a while on a cold start; leave it room.
export const maxDuration = 45

export function POST(request: Request) {
  return handleProposalRun(request)
}
