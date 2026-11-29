import "server-only"

import { getServerEnv, type ServerEnv } from "@/lib/env"

import { createSnapTradeProvider } from "./snaptrade/adapter"
import type { BrokerageProvider } from "./types"

export type {
  BrokerageProvider,
  ConnectionLinkOptions,
  ProviderUser,
} from "./types"
export { BrokerageProviderError } from "./types"

/** SnapTrade when its keys are set. Null means brokerage connections are off. */
export function getBrokerageProvider(
  env: ServerEnv = getServerEnv(),
): BrokerageProvider | null {
  if (!env.SNAPTRADE_CLIENT_ID || !env.SNAPTRADE_CONSUMER_KEY) return null
  return createSnapTradeProvider({
    clientId: env.SNAPTRADE_CLIENT_ID,
    consumerKey: env.SNAPTRADE_CONSUMER_KEY,
  })
}
