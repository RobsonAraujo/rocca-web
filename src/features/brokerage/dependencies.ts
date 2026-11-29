import "server-only"

import { randomUUID } from "node:crypto"

import { createSecretKey } from "@/lib/crypto/secret-box"
import { getServerEnv } from "@/lib/env"

import { getBrokerageProvider } from "./providers"
import { getBrokerageRepository } from "./repository"
import type { BrokerageDeps } from "./service"

/** The id BROKERAGE_CREDENTIALS_KEY is sealed under. A key rotation adds "v2". */
const CREDENTIALS_KEY_ID = "v1"

/**
 * What the service needs, built per request from the env. Null when brokerage
 * connections are off (no SnapTrade keys): callers show "unavailable".
 */
export function getBrokerageDeps(): BrokerageDeps | null {
  const env = getServerEnv()
  const provider = getBrokerageProvider(env)
  if (!provider || !env.BROKERAGE_CREDENTIALS_KEY) return null

  const key = createSecretKey(CREDENTIALS_KEY_ID, env.BROKERAGE_CREDENTIALS_KEY)
  return {
    provider,
    repository: getBrokerageRepository(env),
    keys: { current: key, all: [key] },
    newProviderUserId: randomUUID,
  }
}
