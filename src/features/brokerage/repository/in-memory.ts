import type { BrokerageProviderId } from "../types"
import type {
  BrokerageConsent,
  BrokerageCredential,
  BrokerageEvent,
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
  private readonly events: (BrokerageEvent & { receivedAt: Date })[] = []

  /** Stands in for the database clock (`received_at default now()`). */
  constructor(private readonly now: () => Date = () => new Date()) {}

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

  async findUserIdByProviderUserId(
    provider: BrokerageProviderId,
    providerUserId: string,
  ): Promise<string | null> {
    for (const credential of this.credentials.values()) {
      if (
        credential.provider === provider &&
        credential.providerUserId === providerUserId
      ) {
        return credential.userId
      }
    }
    return null
  }

  async insertEvent(event: BrokerageEvent): Promise<"created" | "duplicate"> {
    if (this.events.some(({ webhookId }) => webhookId === event.webhookId)) {
      return "duplicate"
    }
    this.events.push({ ...event, receivedAt: this.now() })
    return "created"
  }

  async latestEventReceivedAt(
    userId: string,
    provider: BrokerageProviderId,
  ): Promise<string | null> {
    const latest = this.eventsOf(userId, provider).at(-1)
    return latest ? latest.receivedAt.toISOString() : null
  }

  async deleteEventsBefore(
    userId: string,
    provider: BrokerageProviderId,
    before: Date,
  ): Promise<void> {
    for (let index = this.events.length - 1; index >= 0; index -= 1) {
      const event = this.events[index]
      if (
        event?.userId === userId &&
        event.provider === provider &&
        event.receivedAt < before
      ) {
        this.events.splice(index, 1)
      }
    }
  }

  /** Every event stored so far, oldest first. */
  get storedEvents(): readonly BrokerageEvent[] {
    return this.events
  }

  private eventsOf(userId: string, provider: BrokerageProviderId) {
    return this.events
      .filter((event) => event.userId === userId && event.provider === provider)
      .sort((a, b) => a.receivedAt.getTime() - b.receivedAt.getTime())
  }

  /** Every acceptance recorded so far, oldest first. */
  get recordedConsents(): readonly BrokerageConsent[] {
    return this.consents
  }
}

function key(userId: string, provider: BrokerageProviderId) {
  return `${provider}:${userId}`
}
