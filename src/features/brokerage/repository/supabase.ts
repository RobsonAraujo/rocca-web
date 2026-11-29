import "server-only"

import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js"
import { z } from "zod"

import { BROKERAGE_PROVIDERS } from "../constants"
import type { BrokerageProviderId } from "../types"
import type {
  BrokerageConsent,
  BrokerageCredential,
  BrokerageEvent,
  BrokerageRepository,
  InsertCredentialResult,
} from "./types"

/** Postgres error code for `unique_violation`. */
const UNIQUE_VIOLATION = "23505"

export const CREDENTIALS_TABLE = "brokerage_credentials"
export const CONSENTS_TABLE = "brokerage_consents"
export const EVENTS_TABLE = "brokerage_webhook_events"

/** Only the part of the client this repository uses, so tests can fake it. */
export type BrokerageSupabaseClient = Pick<SupabaseClient, "from">

const userIdRowSchema = z.object({ user_id: z.string() })
const receivedAtRowSchema = z.object({ received_at: z.string() })

const credentialRowSchema = z.object({
  user_id: z.string(),
  provider: z.enum(BROKERAGE_PROVIDERS),
  provider_user_id: z.string(),
  encrypted_secret: z.string(),
})

/**
 * Reads and writes the brokerage tables (supabase/migrations/0004). They're
 * closed to the publishable key, so the client must be the admin one
 * (`createSupabaseAdminClient`), and every query filters by the user id the
 * caller got from the session.
 */
export class SupabaseBrokerageRepository implements BrokerageRepository {
  constructor(private readonly client: BrokerageSupabaseClient) {}

  async findCredential(
    userId: string,
    provider: BrokerageProviderId,
  ): Promise<BrokerageCredential | null> {
    const { data, error } = await this.client
      .from(CREDENTIALS_TABLE)
      .select("user_id, provider, provider_user_id, encrypted_secret")
      .eq("user_id", userId)
      .eq("provider", provider)
      .maybeSingle()

    if (error) throw failure("Failed to read brokerage credential", error)
    if (!data) return null

    const row = credentialRowSchema.parse(data)
    return {
      userId: row.user_id,
      provider: row.provider,
      providerUserId: row.provider_user_id,
      encryptedSecret: row.encrypted_secret,
    }
  }

  async insertCredentialIfAbsent(
    credential: BrokerageCredential,
  ): Promise<InsertCredentialResult> {
    const { error } = await this.client.from(CREDENTIALS_TABLE).insert({
      user_id: credential.userId,
      provider: credential.provider,
      provider_user_id: credential.providerUserId,
      encrypted_secret: credential.encryptedSecret,
    })

    if (!error) return { credential, created: true }

    if (error.code === UNIQUE_VIOLATION) {
      const existing = await this.findCredential(
        credential.userId,
        credential.provider,
      )
      if (existing) return { credential: existing, created: false }
    }
    throw failure("Failed to store brokerage credential", error)
  }

  async hasConsent(consent: BrokerageConsent): Promise<boolean> {
    const { data, error } = await this.client
      .from(CONSENTS_TABLE)
      .select("id")
      .eq("user_id", consent.userId)
      .eq("provider", consent.provider)
      .eq("terms_version", consent.termsVersion)
      .limit(1)

    if (error) throw failure("Failed to read brokerage consent", error)
    return (data?.length ?? 0) > 0
  }

  async recordConsent(consent: BrokerageConsent): Promise<void> {
    const { error } = await this.client.from(CONSENTS_TABLE).insert({
      user_id: consent.userId,
      provider: consent.provider,
      terms_version: consent.termsVersion,
    })

    if (error) throw failure("Failed to record brokerage consent", error)
  }

  async findUserIdByProviderUserId(
    provider: BrokerageProviderId,
    providerUserId: string,
  ): Promise<string | null> {
    const { data, error } = await this.client
      .from(CREDENTIALS_TABLE)
      .select("user_id")
      .eq("provider", provider)
      .eq("provider_user_id", providerUserId)
      .maybeSingle()

    if (error) throw failure("Failed to find a brokerage user", error)
    return data ? userIdRowSchema.parse(data).user_id : null
  }

  async insertEvent(event: BrokerageEvent): Promise<"created" | "duplicate"> {
    const { error } = await this.client.from(EVENTS_TABLE).insert({
      webhook_id: event.webhookId,
      provider: event.provider,
      event_type: event.eventType,
      user_id: event.userId,
      connection_id: event.connectionId,
      account_id: event.accountId,
      occurred_at: event.occurredAt,
    })

    if (!error) return "created"
    if (error.code === UNIQUE_VIOLATION) return "duplicate"
    throw failure("Failed to store a brokerage event", error)
  }

  async latestEventReceivedAt(
    userId: string,
    provider: BrokerageProviderId,
  ): Promise<string | null> {
    const { data, error } = await this.client
      .from(EVENTS_TABLE)
      .select("received_at")
      .eq("user_id", userId)
      .eq("provider", provider)
      .order("received_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw failure("Failed to read brokerage events", error)
    return data ? receivedAtRowSchema.parse(data).received_at : null
  }

  async deleteEventsBefore(
    userId: string,
    provider: BrokerageProviderId,
    before: Date,
  ): Promise<void> {
    const { error } = await this.client
      .from(EVENTS_TABLE)
      .delete()
      .eq("user_id", userId)
      .eq("provider", provider)
      .lt("received_at", before.toISOString())

    if (error) throw failure("Failed to delete old brokerage events", error)
  }
}

/**
 * Keeps only the code and message. Postgres puts the failing row in
 * `details` (e.g. on a check violation), and that row holds the encrypted
 * secret: it must not reach the logs.
 */
function failure(message: string, error: PostgrestError): Error {
  return new Error(`${message}: ${error.message}`, {
    cause: { code: error.code, message: error.message },
  })
}
