import "server-only"

import { z } from "zod"

import { parseDecimal } from "@/lib/money"

/*
 * What we read from SnapTrade's responses (docs.snaptrade.com/openapi.yaml),
 * validated because vendor output is untrusted input. Only the fields we use
 * are listed; anything else is dropped. Most fields are optional in their
 * spec, so missing ones get a safe default in the adapter, not a failure.
 */

const decimalString = z.string().refine(isDecimal, "Expected a decimal")

function isDecimal(value: string) {
  try {
    parseDecimal(value)
    return true
  } catch {
    return false
  }
}

export const registerUserResponseSchema = z.object({
  userSecret: z.string().min(1),
})

export const loginResponseSchema = z.object({ redirectURI: z.url() })

export const connectionsResponseSchema = z.array(
  z.object({
    id: z.string().min(1),
    created_date: z.string().nullish(),
    disabled: z.boolean().nullish(),
    brokerage: z
      .object({
        name: z.string().nullish(),
        display_name: z.string().nullish(),
        aws_s3_square_logo_url: z.url().nullish(),
        aws_s3_logo_url: z.url().nullish(),
        maintenance_mode: z.boolean().nullish(),
        is_degraded: z.boolean().nullish(),
      })
      .nullish(),
  }),
)

/** Accounts of every kind; only `investment` ones are parsed further. */
export const accountsResponseSchema = z.object({
  results: z.array(z.looseObject({ kind: z.string() })),
})

export const investmentAccountSchema = z.object({
  kind: z.literal("investment"),
  id: z.string().min(1),
  connection_id: z.string().min(1),
  status: z.string().nullish(),
  display_name: z.string().nullish(),
  masked_account_number: z.string(),
  is_paper: z.boolean(),
  // `positions` is the last positions sync, or null when it never happened yet.
  sync_status: z
    .object({ positions: z.string().nullish() })
    .partial()
    .nullish(),
  // A JSON number in their spec (e.g. 84213.55): converted exactly by lib/money.
  net_value: z
    .object({
      amount: z.number().nullish(),
      currency: z.string().nullish(),
    })
    .nullish(),
})

export const balancesResponseSchema = z.array(
  z.object({
    currency: z.object({ code: z.string().min(1) }).nullish(),
    cash: z.number().nullish(),
  }),
)

export const positionsResponseSchema = z.object({
  results: z.array(
    z.object({
      instrument: z.object({
        kind: z.string(),
        symbol: z.string().nullish(),
        description: z.string().nullish(),
        currency: z.string().nullish(),
        // Options and futures: units per contract.
        multiplier: decimalString.nullish(),
      }),
      units: decimalString.nullish(),
      price: decimalString.nullish(),
      currency: z.string().nullish(),
    }),
  ),
  data_freshness: z.object({ as_of: z.string() }),
})

const webhookId = z.string().min(1).max(255)

/** A webhook payload (docs.snaptrade.com/docs/webhooks). Ids aren't always UUIDs. */
export const webhookPayloadSchema = z.object({
  webhookId,
  eventType: z.string().min(1).max(64),
  eventTimestamp: z.string(),
  userId: webhookId.nullish(),
  brokerageAuthorizationId: webhookId.nullish(),
  accountId: webhookId.nullish(),
})
