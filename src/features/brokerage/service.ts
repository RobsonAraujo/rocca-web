import {
  decryptSecret,
  encryptSecret,
  type SecretKey,
} from "@/lib/crypto/secret-box"

import { PROVIDER_TERMS } from "./constants"
import { toLogDetails } from "./errors"
import type {
  BrokerageProvider,
  ProviderUser,
  ProviderWebhookEvent,
} from "./providers/types"
import type { BrokerageRepository } from "./repository/types"
import type { AccountWithHoldings, Portfolio } from "./types"

/*
 * Brokerage connections, without Next.js. The caller passes the user id from
 * the session; every dependency is injected so tests use an in-memory
 * repository and a fake provider. Nothing here stores portfolio data.
 */

export type CredentialKeys = {
  /** Seals new secrets. */
  current: SecretKey
  /** Opens existing ones (current plus any older key still in use). */
  all: readonly SecretKey[]
}

export type BrokerageDeps = {
  repository: BrokerageRepository
  provider: BrokerageProvider
  keys: CredentialKeys
  /** A fresh random id for a new user at the provider. */
  newProviderUserId: () => string
}

export function currentTermsFor(deps: Pick<BrokerageDeps, "provider">) {
  return PROVIDER_TERMS[deps.provider.id]
}

export async function hasAcceptedCurrentTerms(
  userId: string,
  deps: BrokerageDeps,
): Promise<boolean> {
  return deps.repository.hasConsent({
    userId,
    provider: deps.provider.id,
    termsVersion: currentTermsFor(deps).version,
  })
}

export type StartConnectionInput = {
  userId: string
  /** The user ticked "I agree" on this request. */
  agreedToTerms: boolean
  redirectUrl: string
  reconnectConnectionId?: string
}

export type StartConnectionResult =
  | { status: "redirect"; url: string }
  /** No stored acceptance of the current terms, and none given now. */
  | { status: "consent_required" }
  /** The connection to repair isn't one of this user's. */
  | { status: "not_found" }

/**
 * Records the terms acceptance, makes sure the user exists at the provider,
 * and returns the portal link. Provider and database errors are thrown.
 */
export async function startConnection(
  input: StartConnectionInput,
  deps: BrokerageDeps,
): Promise<StartConnectionResult> {
  const consent = {
    userId: input.userId,
    provider: deps.provider.id,
    termsVersion: currentTermsFor(deps).version,
  }
  if (!(await deps.repository.hasConsent(consent))) {
    if (!input.agreedToTerms) return { status: "consent_required" }
    await deps.repository.recordConsent(consent)
  }

  const user = await ensureProviderUser(input.userId, deps)

  if (input.reconnectConnectionId !== undefined) {
    const connections = await deps.provider.listConnections(user)
    if (!connections.some(({ id }) => id === input.reconnectConnectionId)) {
      return { status: "not_found" }
    }
  }

  const url = await deps.provider.createConnectionLink(user, {
    redirectUrl: input.redirectUrl,
    reconnectConnectionId: input.reconnectConnectionId,
  })
  return { status: "redirect", url }
}

export type PortfolioResult =
  { status: "not_connected" } | { status: "ok"; portfolio: Portfolio }

/**
 * Reads the portfolio live from the provider: 2 requests plus 2 per account.
 * An account whose holdings fail comes back with `holdings: null`; a failure
 * to list connections or accounts is thrown.
 */
export async function getPortfolio(
  userId: string,
  deps: BrokerageDeps,
): Promise<PortfolioResult> {
  const user = await findProviderUser(userId, deps)
  if (!user) return { status: "not_connected" }

  const [connections, accounts] = await Promise.all([
    deps.provider.listConnections(user),
    deps.provider.listAccounts(user),
  ])
  if (connections.length === 0) return { status: "not_connected" }

  const holdings = await Promise.allSettled(
    accounts.map((account) =>
      deps.provider.getAccountHoldings(user, account.id),
    ),
  )

  return {
    status: "ok",
    portfolio: {
      connections,
      accounts: accounts.map((account, index): AccountWithHoldings => {
        const result = holdings[index]
        if (result?.status === "fulfilled") {
          return { ...account, holdings: result.value }
        }
        console.warn(
          "[brokerage] Couldn't load an account's holdings",
          toLogDetails(result?.reason),
        )
        return { ...account, holdings: null }
      }),
    },
  }
}

export type DisconnectResult = "disconnected" | "not_found"

/** Removes one of the user's connections at the provider (its accounts go too). */
export async function disconnect(
  userId: string,
  connectionId: string,
  deps: BrokerageDeps,
): Promise<DisconnectResult> {
  const user = await findProviderUser(userId, deps)
  if (!user) return "not_found"

  const connections = await deps.provider.listConnections(user)
  if (!connections.some(({ id }) => id === connectionId)) return "not_found"

  await deps.provider.removeConnection(user, connectionId)
  return "disconnected"
}

/**
 * Accepts webhooks this old, a day at most. SnapTrade retries an undelivered
 * one for hours (starting 30 minutes later), and the webhook id already makes
 * a replay harmless, so their sample's 5-minute window would drop retries.
 */
export const WEBHOOK_MAX_AGE_MS = 24 * 60 * 60 * 1000
/** Clocks drift: a little ahead is fine, far ahead is forged or broken. */
const WEBHOOK_MAX_SKEW_MS = 5 * 60 * 1000

export type RecordEventResult =
  | { status: "recorded"; userId: string }
  /** Already stored: the provider retried. */
  | { status: "duplicate" }
  /** Not for the dashboard, not one of our users, or too old: acknowledged and dropped. */
  | { status: "ignored" }

/**
 * Stores a verified webhook so the user's open dashboard knows to refresh.
 * Only ids and a time are kept, and only for our own users.
 */
export async function recordWebhookEvent(
  event: ProviderWebhookEvent,
  deps: BrokerageDeps,
  now: Date,
): Promise<RecordEventResult> {
  const age = now.getTime() - new Date(event.occurredAt).getTime()
  if (age > WEBHOOK_MAX_AGE_MS || age < -WEBHOOK_MAX_SKEW_MS) {
    return { status: "ignored" }
  }
  if (!event.affectsPortfolio || !event.providerUserId) {
    return { status: "ignored" }
  }

  const userId = await deps.repository.findUserIdByProviderUserId(
    deps.provider.id,
    event.providerUserId,
  )
  if (!userId) return { status: "ignored" }

  const result = await deps.repository.insertEvent({
    webhookId: event.webhookId,
    provider: deps.provider.id,
    eventType: event.eventType,
    userId,
    connectionId: event.connectionId,
    accountId: event.accountId,
    occurredAt: event.occurredAt,
  })
  return result === "created"
    ? { status: "recorded", userId }
    : { status: "duplicate" }
}

/** Events older than this are only noise: long past any retry. */
export const EVENT_RETENTION_MS = 7 * 24 * 60 * 60 * 1000

export async function pruneOldEvents(
  userId: string,
  deps: BrokerageDeps,
  now: Date,
): Promise<void> {
  await deps.repository.deleteEventsBefore(
    userId,
    deps.provider.id,
    new Date(now.getTime() - EVENT_RETENTION_MS),
  )
}

/**
 * A marker that changes whenever a new event arrives for the user. The
 * dashboard renders with it and polls for a different one to know when to
 * refresh. Null until the first event.
 */
export async function getEventsVersion(
  userId: string,
  deps: BrokerageDeps,
): Promise<string | null> {
  return deps.repository.latestEventReceivedAt(userId, deps.provider.id)
}

async function findProviderUser(
  userId: string,
  deps: BrokerageDeps,
): Promise<ProviderUser | null> {
  const credential = await deps.repository.findCredential(
    userId,
    deps.provider.id,
  )
  if (!credential) return null
  return {
    providerUserId: credential.providerUserId,
    secret: decryptSecret(
      credential.encryptedSecret,
      deps.keys.all,
      secretContext(userId, deps.provider.id),
    ),
  }
}

/** The user's account at the provider, registering one the first time. */
async function ensureProviderUser(
  userId: string,
  deps: BrokerageDeps,
): Promise<ProviderUser> {
  const existing = await findProviderUser(userId, deps)
  if (existing) return existing

  const providerUserId = deps.newProviderUserId()
  const { secret } = await deps.provider.registerUser(providerUserId)
  const { created } = await deps.repository.insertCredentialIfAbsent({
    userId,
    provider: deps.provider.id,
    providerUserId,
    encryptedSecret: encryptSecret(
      secret,
      deps.keys.current,
      secretContext(userId, deps.provider.id),
    ),
  })
  if (created) return { providerUserId, secret }

  // Another request registered this user first: drop the one we just made.
  // If that fails it's an empty user (no connections, not billed); the id is
  // logged so it can be deleted by hand.
  try {
    await deps.provider.deleteUser(providerUserId)
  } catch (error) {
    console.warn("[brokerage] Couldn't delete an orphaned provider user", {
      providerUserId,
      ...toLogDetails(error),
    })
  }

  const winner = await findProviderUser(userId, deps)
  if (!winner) throw new Error("Brokerage credential vanished after a race")
  return winner
}

/** Binds a sealed secret to its owner and provider (the AAD in lib/crypto). */
function secretContext(userId: string, provider: string) {
  return `brokerage:${provider}:${userId}`
}
