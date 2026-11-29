/** Aggregators we can store credentials for. Matches the check in migration 0004. */
export const BROKERAGE_PROVIDERS = ["snaptrade"] as const

/**
 * The End User Terms each provider requires users to accept before they
 * connect (docs/snaptrade-rules.md, rule 1). When the provider updates its
 * terms, change the version: everyone is asked to accept again.
 */
export const PROVIDER_TERMS = {
  snaptrade: {
    version: "2025-01-08",
    url: "https://snaptrade.com/terms-and-conditions",
  },
} as const satisfies Record<
  (typeof BROKERAGE_PROVIDERS)[number],
  { version: string; url: string }
>

/** Names of the connect form's fields. */
export const CONNECT_FIELDS = {
  agree: "agree",
  reconnect: "reconnect",
} as const
