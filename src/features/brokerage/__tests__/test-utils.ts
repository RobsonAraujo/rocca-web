import { randomBytes } from "node:crypto"

import { vi } from "vitest"

import { createSecretKey } from "@/lib/crypto/secret-box"

import type {
  BrokerageProvider,
  ProviderWebhookEvent,
} from "../providers/types"
import { InMemoryBrokerageRepository } from "../repository/in-memory"
import type { BrokerageDeps } from "../service"
import type {
  AccountHoldings,
  BrokerageAccount,
  BrokerageConnection,
} from "../types"

export const testUserId = "3c9d2f1e-8a4b-4c6d-9e0f-1a2b3c4d5e6f"
export const testConnectionId = "0b8f5a1c-2d3e-4f50-8a9b-c1d2e3f40516"
export const portalUrl = "https://app.snaptrade.com/snapTrade/redeemToken?t=1"

export const testConnection: BrokerageConnection = {
  id: testConnectionId,
  createdAt: "2026-11-01T12:00:00.000Z",
  brokerageName: "Robinhood",
  logoUrl: null,
  disabled: false,
  degraded: false,
}

export const testAccount: BrokerageAccount = {
  id: "9a1b2c3d-4e5f-4a6b-8c7d-0e1f2a3b4c5d",
  connectionId: testConnectionId,
  name: "Individual",
  maskedNumber: "****8443",
  isPaper: false,
  holdingsSynced: true,
  totalValue: { cents: 123456, currency: "USD" },
}

export const testHoldings: AccountHoldings = {
  positions: [
    {
      symbol: "AAPL",
      description: "Apple Inc.",
      kind: "stock",
      quantity: "3.5",
      price: "182.31",
      marketValueCents: 63809,
      currency: "USD",
    },
  ],
  cash: [{ cents: 59647, currency: "USD" }],
  updatedAt: "2026-11-28T15:00:00.000Z",
}

export const testWebhookEvent: ProviderWebhookEvent = {
  webhookId: "7467e5e4-4b59-4514-9d04-d05dbc10dea9",
  eventType: "CONNECTION_ADDED",
  affectsPortfolio: true,
  providerUserId: "provider-user-1",
  connectionId: testConnectionId,
  accountId: null,
  occurredAt: "2026-11-29T10:00:00.000Z",
}

/** A provider where every call succeeds unless a test overrides it. */
export function createFakeProvider(
  overrides: Partial<BrokerageProvider> = {},
): BrokerageProvider {
  return {
    id: "snaptrade",
    registerUser: vi.fn(async (providerUserId: string) => ({
      secret: `secret-for-${providerUserId}`,
    })),
    deleteUser: vi.fn(async () => {}),
    createConnectionLink: vi.fn(async () => portalUrl),
    listConnections: vi.fn(async () => [testConnection]),
    listAccounts: vi.fn(async () => [testAccount]),
    getAccountHoldings: vi.fn(async () => testHoldings),
    removeConnection: vi.fn(async () => {}),
    parseWebhook: vi.fn(() => testWebhookEvent),
    ...overrides,
  }
}

/** Service dependencies backed by memory, with a fresh encryption key. */
export function createTestDeps(
  overrides: Partial<Omit<BrokerageDeps, "repository">> = {},
  /** The repository's clock, for `received_at`. */
  now?: () => Date,
) {
  const key = createSecretKey("v1", randomBytes(32).toString("base64"))
  const repository = new InMemoryBrokerageRepository(now)
  let nextId = 0
  const deps: BrokerageDeps = {
    repository,
    provider: createFakeProvider(),
    keys: { current: key, all: [key] },
    newProviderUserId: () => `provider-user-${++nextId}`,
    ...overrides,
  }
  return { ...deps, repository }
}
