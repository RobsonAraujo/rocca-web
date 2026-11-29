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
}
