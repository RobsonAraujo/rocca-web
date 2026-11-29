import "server-only"

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"

/*
 * Authenticated encryption (AES-256-GCM) for small secrets kept in the
 * database, like a user's SnapTrade userSecret. A database dump alone reveals
 * nothing: the key lives only in the server's env.
 *
 * Format: `<keyId>.<iv>.<ciphertext>.<tag>`, base64url. The key id makes
 * rotation possible later: new values are sealed with the current key, old
 * ones still open with the key they name.
 *
 * The associated data (the owner's user id) is authenticated but not stored,
 * so a value copied into another user's row fails to open.
 */

const ALGORITHM = "aes-256-gcm"
const KEY_BYTES = 32
const IV_BYTES = 12
const TAG_BYTES = 16
const KEY_ID_PATTERN = /^[a-z0-9]{1,16}$/

export type SecretKey = { readonly id: string; readonly bytes: Buffer }

/** `base64` must decode to 32 random bytes (`openssl rand -base64 32`). */
export function createSecretKey(id: string, base64: string): SecretKey {
  if (!KEY_ID_PATTERN.test(id)) {
    throw new Error("A secret key id must be 1–16 lowercase letters or digits")
  }
  const bytes = Buffer.from(base64, "base64")
  if (bytes.length !== KEY_BYTES) {
    throw new Error("A secret key must be 32 bytes, base64-encoded")
  }
  return { id, bytes }
}

export function encryptSecret(
  plaintext: string,
  key: SecretKey,
  associatedData: string,
): string {
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv(ALGORITHM, key.bytes, iv, {
    authTagLength: TAG_BYTES,
  })
  cipher.setAAD(toAssociatedData(associatedData))
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ])

  return [
    key.id,
    iv.toString("base64url"),
    ciphertext.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
  ].join(".")
}

/** Throws when the value was tampered with, or the key or associated data don't match. */
export function decryptSecret(
  sealed: string,
  keys: readonly SecretKey[],
  associatedData: string,
): string {
  const [keyId, iv, ciphertext, tag, ...rest] = sealed.split(".")
  if (
    keyId === undefined ||
    iv === undefined ||
    ciphertext === undefined ||
    tag === undefined ||
    rest.length > 0
  ) {
    throw new Error("Malformed encrypted secret")
  }

  const key = keys.find((candidate) => candidate.id === keyId)
  if (!key) throw new Error("No key matches this encrypted secret")

  const ivBytes = Buffer.from(iv, "base64url")
  const tagBytes = Buffer.from(tag, "base64url")
  if (ivBytes.length !== IV_BYTES || tagBytes.length !== TAG_BYTES) {
    throw new Error("Malformed encrypted secret")
  }

  try {
    const decipher = createDecipheriv(ALGORITHM, key.bytes, ivBytes, {
      authTagLength: TAG_BYTES,
    })
    decipher.setAAD(toAssociatedData(associatedData))
    decipher.setAuthTag(tagBytes)
    return Buffer.concat([
      decipher.update(Buffer.from(ciphertext, "base64url")),
      decipher.final(),
    ]).toString("utf8")
  } catch (error) {
    throw new Error("Failed to decrypt secret", { cause: error })
  }
}

// An empty value would bind the secret to nothing, which defeats the point.
function toAssociatedData(value: string): Buffer {
  if (value.length === 0) {
    throw new Error("Associated data must not be empty")
  }
  return Buffer.from(value, "utf8")
}
