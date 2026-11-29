import type { BrokerageProviderId } from "../types"

/** What we keep to act as the user at the provider. Nothing about their portfolio. */
export type BrokerageCredential = {
  userId: string
  provider: BrokerageProviderId
  /** Our random id for the user at the provider (never our own user id). */
  providerUserId: string
  /** The provider's per-user secret, already encrypted with `lib/crypto`. */
  encryptedSecret: string
}

/** One acceptance of the provider's End User Terms. */
export type BrokerageConsent = {
  userId: string
  provider: BrokerageProviderId
  termsVersion: string
}

/**
 * A provider notification, reduced to what tells the dashboard to refresh:
 * ids, a type and a time. Never market data (docs/snaptrade-rules.md, rule 2).
 */
export type BrokerageEvent = {
  /** The provider's id for the notification; a retry reuses it. */
  webhookId: string
  provider: BrokerageProviderId
  eventType: string
  userId: string
  connectionId: string | null
  accountId: string | null
  /** When it happened at the provider (ISO, UTC). */
  occurredAt: string
}

export type InsertCredentialResult = {
  /** The stored credential: ours when `created`, otherwise the one already there. */
  credential: BrokerageCredential
  created: boolean
}

/**
 * Every method takes the user id from the caller, who must get it from the
 * session (`verifySession()`), never from the client: the tables are read
 * with the secret key, so RLS isn't there to catch a wrong id.
 */
export interface BrokerageRepository {
  findCredential(
    userId: string,
    provider: BrokerageProviderId,
  ): Promise<BrokerageCredential | null>
  /**
   * Stores the credential unless the user already has one for this provider,
   * which happens when two "Connect" clicks race. Returns whichever is stored,
   * so the loser can clean up what it registered at the provider.
   */
  insertCredentialIfAbsent(
    credential: BrokerageCredential,
  ): Promise<InsertCredentialResult>
  hasConsent(consent: BrokerageConsent): Promise<boolean>
  /** Appends evidence of an acceptance. Consents are never edited or removed. */
  recordConsent(consent: BrokerageConsent): Promise<void>
  /** The user behind a provider user id (from a webhook), or null if it isn't ours. */
  findUserIdByProviderUserId(
    provider: BrokerageProviderId,
    providerUserId: string,
  ): Promise<string | null>
  /** "duplicate" when this webhook id is already stored: the provider retried. */
  insertEvent(event: BrokerageEvent): Promise<"created" | "duplicate">
  /** When the user's latest event arrived (ISO), or null: the dashboard's change marker. */
  latestEventReceivedAt(
    userId: string,
    provider: BrokerageProviderId,
  ): Promise<string | null>
  /** Drops the user's events received before `before`. */
  deleteEventsBefore(
    userId: string,
    provider: BrokerageProviderId,
    before: Date,
  ): Promise<void>
}
