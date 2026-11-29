import { routes } from "@/config/routes"

import { portalReturnSchema } from "./schema"

/** The query param the dashboard reads to tell the user how connecting went. */
export const CONNECT_RESULT_PARAM = "brokerage"

export const CONNECT_RESULTS = ["connected", "failed", "cancelled"] as const

export type ConnectResult = (typeof CONNECT_RESULTS)[number]

export function isConnectResult(value: unknown): value is ConnectResult {
  return CONNECT_RESULTS.some((result) => result === value)
}

const RESULT_FOR_STATUS = {
  SUCCESS: "connected",
  ERROR: "failed",
  ABANDONED: "cancelled",
} as const satisfies Record<string, ConnectResult>

/**
 * Reads SnapTrade's return query string. It's only a hint for the message we
 * show: the portfolio itself always comes from the provider, so a forged
 * `status=SUCCESS` changes nothing but the toast.
 */
export function readPortalReturn(params: URLSearchParams): {
  result: ConnectResult
  errorCode: string | null
} {
  const parsed = portalReturnSchema.safeParse({
    status: params.get("status"),
    error_code: params.get("error_code"),
  })
  if (!parsed.success) return { result: "failed", errorCode: null }
  return {
    result: RESULT_FOR_STATUS[parsed.data.status],
    errorCode: parsed.data.error_code ?? null,
  }
}

export function dashboardPathFor(result: ConnectResult) {
  return `${routes.dashboard}?${CONNECT_RESULT_PARAM}=${result}`
}
