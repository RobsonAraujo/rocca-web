import { handleSnapTradeWebhook } from "@/features/brokerage/server"

/** SnapTrade's webhooks (configured in their dashboard). Public, signature-checked. */
export async function POST(request: Request) {
  return handleSnapTradeWebhook(request)
}
