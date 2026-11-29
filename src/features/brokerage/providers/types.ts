import type {
  AccountHoldings,
  BrokerageAccount,
  BrokerageConnection,
  BrokerageProviderId,
} from "../types"

/** Who we act as at the provider. `secret` is decrypted: never log it. */
export type ProviderUser = { providerUserId: string; secret: string }

export type ConnectionLinkOptions = {
  /** Where the provider sends the user back after the portal. */
  redirectUrl: string
  /** Repairs this disabled connection instead of creating a new one. */
  reconnectConnectionId?: string
}

/** A verified webhook from the provider: only what tells us something changed. */
export type ProviderWebhookEvent = {
  /** The provider's id for this notification; retries reuse it. */
  webhookId: string
  /** The provider's own name for the event, kept for debugging. */
  eventType: string
  /** Whether it changes what the dashboard shows (connections, accounts, holdings). */
  affectsPortfolio: boolean
  providerUserId: string | null
  connectionId: string | null
  accountId: string | null
  /** When it happened at the provider (ISO, UTC). */
  occurredAt: string
}

/**
 * An aggregator that connects brokerages, read-only. One adapter per vendor
 * (see `snaptrade/`); the service only talks to this interface.
 */
export interface BrokerageProvider {
  readonly id: BrokerageProviderId
  /** Creates the user at the provider and returns their secret. */
  registerUser(providerUserId: string): Promise<{ secret: string }>
  /** Deletes the user and all their data at the provider. Asynchronous there. */
  deleteUser(providerUserId: string): Promise<void>
  /** A one-time link to the provider's connection portal, valid for minutes. */
  createConnectionLink(
    user: ProviderUser,
    options: ConnectionLinkOptions,
  ): Promise<string>
  listConnections(user: ProviderUser): Promise<BrokerageConnection[]>
  /** Open investment accounts only. */
  listAccounts(user: ProviderUser): Promise<BrokerageAccount[]>
  getAccountHoldings(
    user: ProviderUser,
    accountId: string,
  ): Promise<AccountHoldings>
  /** Deletes the connection and its accounts at the provider. Asynchronous there. */
  removeConnection(user: ProviderUser, connectionId: string): Promise<void>
  /**
   * Verifies a webhook's signature and reads it. Throws a
   * `BrokerageProviderError`: "unauthorized" for a bad or missing signature,
   * "rejected" for a body we can't read.
   */
  parseWebhook(rawBody: string, signature: string | null): ProviderWebhookEvent
}

export type BrokerageProviderErrorKind =
  /** Too many requests: try again later. */
  | "rate_limited"
  /** The provider or the brokerage is down or busy. */
  | "unavailable"
  /** Our keys or the user's secret were refused. */
  | "unauthorized"
  | "not_found"
  /** The provider refused the request as sent. */
  | "rejected"
  /** The response didn't match what we expect. */
  | "invalid_response"
  /** No response at all (network error or timeout). */
  | "network"

/**
 * Thrown by adapters. Carries only what's safe to log: no URL (SnapTrade puts
 * the user's secret in the query string), no body, no account data.
 */
export class BrokerageProviderError extends Error {
  readonly kind: BrokerageProviderErrorKind
  readonly status: number | null
  readonly code: string | null
  readonly requestId: string | null

  constructor(
    kind: BrokerageProviderErrorKind,
    message: string,
    details: {
      status?: number | null
      code?: string | null
      requestId?: string | null
      cause?: unknown
    } = {},
  ) {
    super(message, { cause: details.cause })
    this.name = "BrokerageProviderError"
    this.kind = kind
    this.status = details.status ?? null
    this.code = details.code ?? null
    this.requestId = details.requestId ?? null
  }

  /** The fields to log. */
  toLog() {
    return {
      kind: this.kind,
      status: this.status,
      code: this.code,
      requestId: this.requestId,
    }
  }
}
