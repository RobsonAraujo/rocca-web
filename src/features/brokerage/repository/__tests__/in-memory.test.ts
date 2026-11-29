import { describe, expect, it } from "vitest"

import { InMemoryBrokerageRepository } from "../in-memory"
import type { BrokerageCredential } from "../types"

const credential: BrokerageCredential = {
  userId: "user-1",
  provider: "snaptrade",
  providerUserId: "provider-user-1",
  encryptedSecret: "v1.iv.ciphertext.tag",
}

describe("InMemoryBrokerageRepository", () => {
  it("stores one credential per user and provider", async () => {
    const repository = new InMemoryBrokerageRepository()

    await expect(
      repository.insertCredentialIfAbsent(credential),
    ).resolves.toEqual({ credential, created: true })
    await expect(
      repository.findCredential("user-1", "snaptrade"),
    ).resolves.toEqual(credential)
    await expect(
      repository.findCredential("user-2", "snaptrade"),
    ).resolves.toBeNull()
  })

  it("keeps the first credential when a second one races in", async () => {
    const repository = new InMemoryBrokerageRepository()
    await repository.insertCredentialIfAbsent(credential)

    await expect(
      repository.insertCredentialIfAbsent({
        ...credential,
        providerUserId: "provider-user-2",
      }),
    ).resolves.toEqual({ credential, created: false })
  })

  it("records consents per terms version", async () => {
    const repository = new InMemoryBrokerageRepository()
    const consent = {
      userId: "user-1",
      provider: "snaptrade",
      termsVersion: "2025-01-08",
    } as const

    await expect(repository.hasConsent(consent)).resolves.toBe(false)
    await repository.recordConsent(consent)

    await expect(repository.hasConsent(consent)).resolves.toBe(true)
    await expect(
      repository.hasConsent({ ...consent, termsVersion: "2027-01-01" }),
    ).resolves.toBe(false)
    await expect(
      repository.hasConsent({ ...consent, userId: "user-2" }),
    ).resolves.toBe(false)
    expect(repository.recordedConsents).toEqual([consent])
  })
})
