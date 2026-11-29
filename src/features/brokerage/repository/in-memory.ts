import type { BrokerageProviderId } from "../types"
import type {
  BrokerageConsent,
  BrokerageCredential,
  BrokerageRepository,
  InsertCredentialResult,
} from "./types"

/**
 * For service tests. Behaves like the Supabase tables: one credential per user
 * and provider, consents append-only. Never used at runtime: losing
 * credentials on restart would orphan the users we registered at SnapTrade.
 */
export class InMemoryBrokerageRepository implements BrokerageRepository {
  private readonly credentials = new Map<string, BrokerageCredential>()
  private readonly consents: BrokerageConsent[] = []

  async findCredential(
    userId: string,
    provider: BrokerageProviderId,
  ): Promise<BrokerageCredential | null> {
    return this.credentials.get(key(userId, provider)) ?? null
  }

  async insertCredentialIfAbsent(
    credential: BrokerageCredential,
  ): Promise<InsertCredentialResult> {
    const existing = this.credentials.get(
      key(credential.userId, credential.provider),
    )
    if (existing) return { credential: existing, created: false }

    this.credentials.set(key(credential.userId, credential.provider), {
      ...credential,
    })
    return { credential, created: true }
  }

  async hasConsent(consent: BrokerageConsent): Promise<boolean> {
    return this.consents.some(
      (stored) =>
        stored.userId === consent.userId &&
        stored.provider === consent.provider &&
        stored.termsVersion === consent.termsVersion,
    )
  }

  async recordConsent(consent: BrokerageConsent): Promise<void> {
    this.consents.push({ ...consent })
  }

  /** Every acceptance recorded so far, oldest first. */
  get recordedConsents(): readonly BrokerageConsent[] {
    return this.consents
  }
}

function key(userId: string, provider: BrokerageProviderId) {
  return `${provider}:${userId}`
}
