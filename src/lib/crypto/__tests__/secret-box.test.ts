import { randomBytes } from "node:crypto"

import { describe, expect, it } from "vitest"

import { createSecretKey, decryptSecret, encryptSecret } from "../secret-box"

const key = createSecretKey("v1", randomBytes(32).toString("base64"))
const userId = "7f9c2ba4-0000-4000-8000-000000000001"

describe("secret-box", () => {
  it("round-trips a secret bound to its owner", () => {
    const sealed = encryptSecret("user-secret-123", key, userId)

    expect(sealed.startsWith("v1.")).toBe(true)
    expect(sealed).not.toContain("user-secret-123")
    expect(decryptSecret(sealed, [key], userId)).toBe("user-secret-123")
  })

  it("uses a fresh IV every time", () => {
    expect(encryptSecret("same", key, userId)).not.toBe(
      encryptSecret("same", key, userId),
    )
  })

  it("refuses a value copied to another user's row", () => {
    const sealed = encryptSecret("user-secret-123", key, userId)

    expect(() => decryptSecret(sealed, [key], "someone-else")).toThrow(
      "Failed to decrypt secret",
    )
  })

  it("refuses a tampered value", () => {
    const [id, iv, ciphertext, tag] = encryptSecret(
      "user-secret-123",
      key,
      userId,
    ).split(".")
    const flipped = `${ciphertext?.startsWith("A") ? "B" : "A"}${ciphertext?.slice(1)}`

    expect(() =>
      decryptSecret([id, iv, flipped, tag].join("."), [key], userId),
    ).toThrow("Failed to decrypt secret")
  })

  it("refuses the wrong key, even under the same id", () => {
    const sealed = encryptSecret("user-secret-123", key, userId)
    const other = createSecretKey("v1", randomBytes(32).toString("base64"))

    expect(() => decryptSecret(sealed, [other], userId)).toThrow(
      "Failed to decrypt secret",
    )
  })

  it("opens old values with the key they name, after a rotation", () => {
    const sealed = encryptSecret("user-secret-123", key, userId)
    const next = createSecretKey("v2", randomBytes(32).toString("base64"))

    expect(decryptSecret(sealed, [next, key], userId)).toBe("user-secret-123")
    expect(() => decryptSecret(sealed, [next], userId)).toThrow(
      "No key matches this encrypted secret",
    )
  })

  it("rejects malformed values without leaking them", () => {
    for (const value of ["", "v1.abc", "v1.a.b.c.d", "plain-secret"]) {
      expect(() => decryptSecret(value, [key], userId)).toThrow(
        "Malformed encrypted secret",
      )
    }
  })

  it("requires associated data", () => {
    expect(() => encryptSecret("user-secret-123", key, "")).toThrow(
      "Associated data must not be empty",
    )
  })

  it("only accepts 32-byte keys with a simple id", () => {
    expect(() =>
      createSecretKey("v1", randomBytes(16).toString("base64")),
    ).toThrow("must be 32 bytes")
    expect(() =>
      createSecretKey("v.1", randomBytes(32).toString("base64")),
    ).toThrow("lowercase letters or digits")
  })
})
