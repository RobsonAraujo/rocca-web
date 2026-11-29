import type { Cents } from "@/lib/money"

import type { BROKERAGE_PROVIDERS } from "./constants"

/*
 * The portfolio as Rocca sees it, independent of the aggregator. Everything
 * is plain data (no bigint, no class) so it can be handed to the client as is.
 * It's read live and never stored (docs/snaptrade-rules.md, rule 2).
 */

export type BrokerageProviderId = (typeof BROKERAGE_PROVIDERS)[number]

/** One login at a brokerage. A connection holds one or more accounts. */
export type BrokerageConnection = {
  id: string
  /** When the user connected it (ISO, UTC), if the provider says. */
  createdAt: string | null
  brokerageName: string
  logoUrl: string | null
  /** The brokerage no longer accepts the login: the user must reconnect. */
  disabled: boolean
  /** The brokerage is in maintenance or degraded: data may be stale. */
  degraded: boolean
}

/** An amount in the minor units of its currency (cents for USD). */
export type Money = { cents: Cents; currency: string }

export type BrokerageAccount = {
  id: string
  connectionId: string
  /** The brokerage's name for the account, when it gives one. */
  name: string | null
  /** Only the last digits, e.g. "****8443". We never get the full number. */
  maskedNumber: string
  isPaper: boolean
  /** False until the provider's first positions sync after connecting. */
  holdingsSynced: boolean
  /** Total market value as reported by the brokerage. */
  totalValue: Money | null
}

export type PositionKind =
  "stock" | "etf" | "fund" | "crypto" | "option" | "bond" | "other"

export type BrokeragePosition = {
  symbol: string
  description: string | null
  kind: PositionKind
  /** Exact decimal text: fractional shares stay exact. Null when unknown. */
  quantity: string | null
  /** Last known price per share, as exact decimal text. */
  price: string | null
  /** quantity × price (× contract multiplier for options), in `currency`. */
  marketValueCents: Cents | null
  currency: string | null
}

export type AccountHoldings = {
  positions: BrokeragePosition[]
  /** Cash per currency. */
  cash: Money[]
  /** When the provider last fetched this data from the brokerage (ISO, UTC). */
  updatedAt: string
}

export type AccountWithHoldings = BrokerageAccount & {
  /** Null when this account's holdings couldn't be loaded right now. */
  holdings: AccountHoldings | null
}

export type Portfolio = {
  connections: BrokerageConnection[]
  accounts: AccountWithHoldings[]
}

/** What the connect page needs to render. */
export type ConnectBrokerageState =
  | { status: "unavailable" }
  | { status: "ready"; hasAcceptedTerms: boolean; termsUrl: string }

/** The connect form's state. Success is a redirect to the provider's portal. */
export type ConnectFormState =
  { status: "idle" } | { status: "error"; message: string }

export const initialConnectFormState: ConnectFormState = { status: "idle" }

/** What the dashboard's portfolio section renders. */
export type PortfolioState =
  | { status: "unavailable" }
  | { status: "not_connected"; eventsVersion: string | null }
  | { status: "ok"; portfolio: Portfolio; eventsVersion: string | null }

/** The disconnect form's state. */
export type DisconnectFormState =
  | { status: "idle" }
  /** `since`: the events version before disconnecting, to wait for the next one. */
  | { status: "disconnected"; since: string | null }
  | { status: "error"; message: string }

export const initialDisconnectFormState: DisconnectFormState = {
  status: "idle",
}
