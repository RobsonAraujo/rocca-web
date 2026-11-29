import { vi } from "vitest"

import type { AuthGateway } from "../gateway/types"

/** A gateway where every call succeeds unless a test overrides it. */
export function createFakeAuthGateway(
  overrides: Partial<AuthGateway> = {},
): AuthGateway {
  return {
    signInWithPassword: vi.fn(async () => ({ ok: true as const })),
    signUp: vi.fn(async () => ({ ok: true as const, signedIn: false })),
    startOAuthSignIn: vi.fn(async () => ({
      ok: true as const,
      url: "https://accounts.google.com/o/oauth2/auth?client_id=test",
    })),
    exchangeOAuthCode: vi.fn(async () => ({ ok: true as const })),
    verifyEmailLink: vi.fn(async () => ({ ok: true as const })),
    requestPasswordReset: vi.fn(async () => ({ ok: true as const })),
    updatePassword: vi.fn(async () => ({ ok: true as const })),
    signOut: vi.fn(async () => ({ ok: true as const })),
    ...overrides,
  }
}

export const testUserId = "8f14e45f-ceea-467a-9f3b-2c8e4f7a1b2d"
