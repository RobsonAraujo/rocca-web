import "server-only"

import type { z } from "zod"

import {
  decimalFromNumber,
  decimalToCents,
  multiplyDecimals,
  parseDecimal,
} from "@/lib/money"

import type {
  AccountHoldings,
  BrokerageAccount,
  BrokerageConnection,
  BrokeragePosition,
  Money,
  PositionKind,
} from "../../types"
import { BrokerageProviderError, type BrokerageProvider } from "../types"

import {
  createSnapTradeClient,
  type SnapTradeClientConfig,
  type SnapTradeRequestFn,
} from "./client"
import {
  accountsResponseSchema,
  balancesResponseSchema,
  connectionsResponseSchema,
  investmentAccountSchema,
  loginResponseSchema,
  positionsResponseSchema,
  registerUserResponseSchema,
} from "./schemas"

/** SnapTrade's Connection Portal lives under this domain. */
const PORTAL_HOST_SUFFIX = ".snaptrade.com"

/** Accounts that no longer exist at the brokerage. */
const HIDDEN_ACCOUNT_STATUSES = new Set(["closed", "archived"])

const POSITION_KINDS: Record<string, PositionKind> = {
  stock: "stock",
  preferred_stock: "stock",
  adr: "stock",
  etf: "etf",
  mutualfund: "fund",
  cef: "fund",
  crypto: "crypto",
  option: "option",
  bond: "bond",
}

/** SnapTrade, read-only (Commercial API key). See docs/decisions/0002. */
export function createSnapTradeProvider(
  config: SnapTradeClientConfig,
): BrokerageProvider {
  return createProvider(createSnapTradeClient(config))
}

/** Split out so tests can pass a fake `request`. */
export function createProvider(request: SnapTradeRequestFn): BrokerageProvider {
  return {
    id: "snaptrade",

    async registerUser(providerUserId) {
      const data = await request({
        operation: "registerUser",
        method: "POST",
        path: "/snapTrade/registerUser",
        body: { userId: providerUserId },
      })
      const { userSecret } = parse(
        registerUserResponseSchema,
        data,
        "registerUser",
      )
      return { secret: userSecret }
    },

    async deleteUser(providerUserId) {
      await request({
        operation: "deleteUser",
        method: "DELETE",
        path: "/snapTrade/deleteUser",
        query: { userId: providerUserId },
      })
    },

    async createConnectionLink(user, options) {
      const data = await request({
        operation: "login",
        method: "POST",
        path: "/snapTrade/login",
        user,
        body: {
          connectionType: "read",
          customRedirect: options.redirectUrl,
          immediateRedirect: true,
          reconnect: options.reconnectConnectionId,
        },
      })
      const { redirectURI } = parse(loginResponseSchema, data, "login")
      return assertPortalUrl(redirectURI)
    },

    async listConnections(user) {
      const data = await request({
        operation: "listConnections",
        method: "GET",
        path: "/authorizations",
        user,
      })
      return parse(connectionsResponseSchema, data, "listConnections").map(
        (connection): BrokerageConnection => ({
          id: connection.id,
          brokerageName:
            connection.brokerage?.display_name ??
            connection.brokerage?.name ??
            "Brokerage",
          logoUrl:
            connection.brokerage?.aws_s3_square_logo_url ??
            connection.brokerage?.aws_s3_logo_url ??
            null,
          disabled: connection.disabled ?? false,
          degraded: Boolean(
            connection.brokerage?.maintenance_mode ||
            connection.brokerage?.is_degraded,
          ),
        }),
      )
    },

    async listAccounts(user) {
      const data = await request({
        operation: "listAccounts",
        method: "GET",
        path: "/accounts/all",
        user,
      })
      return parse(accountsResponseSchema, data, "listAccounts")
        .results.filter((account) => account.kind === "investment")
        .map((account) =>
          parse(investmentAccountSchema, account, "listAccounts"),
        )
        .filter((account) => !HIDDEN_ACCOUNT_STATUSES.has(account.status ?? ""))
        .map((account): BrokerageAccount => ({
          id: account.id,
          connectionId: account.connection_id,
          name: account.display_name ?? null,
          maskedNumber: account.masked_account_number,
          isPaper: account.is_paper,
          totalValue: toMoney(
            account.net_value?.amount,
            account.net_value?.currency,
          ),
        }))
    },

    async getAccountHoldings(user, accountId) {
      const path = `/accounts/${encodeURIComponent(accountId)}`
      const [balancesData, positionsData] = await Promise.all([
        request({
          operation: "getBalances",
          method: "GET",
          path: `${path}/balances`,
          user,
        }),
        request({
          operation: "getPositions",
          method: "GET",
          path: `${path}/positions/all`,
          user,
        }),
      ])

      const balances = parse(
        balancesResponseSchema,
        balancesData,
        "getBalances",
      )
      const positions = parse(
        positionsResponseSchema,
        positionsData,
        "getPositions",
      )

      return {
        cash: balances.flatMap((balance) => {
          const money = toMoney(balance.cash, balance.currency?.code)
          return money ? [money] : []
        }),
        positions: positions.results
          // Cash is reported once, by the balances above.
          .filter((position) => position.instrument.kind !== "cash")
          .map(toPosition),
        updatedAt: toIsoDate(positions.data_freshness.as_of, "getPositions"),
      } satisfies AccountHoldings
    },

    async removeConnection(user, connectionId) {
      await request({
        operation: "removeConnection",
        method: "DELETE",
        path: `/connection/${encodeURIComponent(connectionId)}`,
        user,
      })
    },
  }
}

type SnapTradePosition = z.infer<
  typeof positionsResponseSchema
>["results"][number]

function toPosition(position: SnapTradePosition): BrokeragePosition {
  const { instrument, units, price } = position
  let marketValueCents: number | null = null
  if (units != null && price != null) {
    const perUnit = multiplyDecimals(
      parseDecimal(price),
      parseDecimal(instrument.multiplier ?? "1"),
    )
    marketValueCents = decimalToCents(
      multiplyDecimals(parseDecimal(units), perUnit),
    )
  }

  return {
    symbol: instrument.symbol ?? "",
    description: instrument.description ?? null,
    kind: POSITION_KINDS[instrument.kind] ?? "other",
    quantity: units ?? null,
    price: price ?? null,
    marketValueCents,
    currency: toCurrency(position.currency ?? instrument.currency),
  }
}

function toMoney(
  amount: number | null | undefined,
  currency: string | null | undefined,
): Money | null {
  const code = toCurrency(currency)
  if (amount == null || !code) return null
  return { cents: decimalToCents(decimalFromNumber(amount)), currency: code }
}

/** An ISO 4217 code, or null: `Intl` throws on a malformed one when formatting. */
function toCurrency(value: string | null | undefined): string | null {
  return value && /^[A-Z]{3}$/.test(value) ? value : null
}

function toIsoDate(value: string, operation: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new BrokerageProviderError(
      "invalid_response",
      `SnapTrade ${operation}: unreadable date`,
    )
  }
  return date.toISOString()
}

/** Never send the user to a URL that isn't SnapTrade's portal. */
function assertPortalUrl(value: string): string {
  const url = new URL(value)
  if (url.protocol !== "https:" || !url.hostname.endsWith(PORTAL_HOST_SUFFIX)) {
    throw new BrokerageProviderError(
      "invalid_response",
      "SnapTrade login: the portal link isn't on snaptrade.com",
    )
  }
  return url.toString()
}

function parse<T>(schema: z.ZodType<T>, data: unknown, operation: string): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    // Paths and codes only: issue messages can quote values.
    throw new BrokerageProviderError(
      "invalid_response",
      `SnapTrade ${operation}: unexpected response`,
      {
        cause: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          code: issue.code,
        })),
      },
    )
  }
  return result.data
}
