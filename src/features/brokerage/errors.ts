import { BrokerageProviderError } from "./providers/types"

/**
 * What to log about a failure: the provider's status, code and request id,
 * or the error's name and message. Never the raw error, whose cause could
 * hold a URL with the user's secret.
 */
export function toLogDetails(error: unknown) {
  if (error instanceof BrokerageProviderError) return error.toLog()
  if (error instanceof Error)
    return { name: error.name, message: error.message }
  return { error: "non-error thrown" }
}
