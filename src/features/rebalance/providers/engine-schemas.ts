import { z } from "zod"

/*
 * The Rocca engine's responses (rocca-engine/api/schemas.py). Only the fields
 * the app uses; anything else is dropped, so new engine fields don't break us.
 */

const fraction = z.number().finite()

const riskSnapshotSchema = z.object({
  volatility_annual: fraction,
  effective_number_of_positions: z.number().finite(),
  cash_weight: fraction,
  risk_contribution: z.record(z.string(), fraction).default({}),
})

const tradeSchema = z.object({
  ticker: z.string().min(1),
  action: z.enum(["BUY", "SELL"]),
  shares: z.number().finite().positive(),
  amount_usd: z.number().finite().nonnegative(),
  price: z.number().finite().positive(),
})

const newsEvidenceSchema = z.object({
  headline: z.string(),
  source: z.string().nullish(),
  published_at: z.string().nullish(),
  url: z.string().nullish(),
})

const assetSchema = z.object({
  ticker: z.string().min(1),
  action: z.enum(["BUY", "SELL", "HOLD"]),
  current_weight: fraction,
  weight_after_trades: fraction.nullish(),
  user_target_weight: fraction.nullish(),
  news_evidence: z.array(newsEvidenceSchema).nullish(),
  reason_codes: z.array(z.string()).default([]),
})

const coverageSchema = z.object({
  unpriced: z.array(z.string()).default([]),
  frozen: z.array(z.string()).default([]),
  fetching: z.array(z.string()).default([]),
})

export const aiMetaSchema = z.object({
  provider: z.string(),
  model: z.string(),
  tier: z.enum(["free", "paid", "local"]),
  waited_seconds: z.number().nonnegative(),
  elapsed_seconds: z.number().nonnegative(),
  // What the provider reported for this answer; absent from an older engine
  // and null when the provider doesn't report usage.
  input_tokens: z.number().int().nonnegative().nullish(),
  output_tokens: z.number().int().nonnegative().nullish(),
})

export const recommendationSchema = z.object({
  status: z.string(),
  allocation_mode: z.enum(["user_targets", "model"]).nullish(),
  risk_profile: z.string().nullish(),
  as_of: z.string().nullish(),
  portfolio_value_usd: z.number().finite().nonnegative().nullish(),
  trades: z.array(tradeSchema).default([]),
  assets: z.array(assetSchema).default([]),
  current: riskSnapshotSchema.nullish(),
  after_trades: riskSnapshotSchema.nullish(),
  warnings: z.array(z.string()).default([]),
  model_notes: z.array(z.string()).default([]),
  coverage: coverageSchema.nullish(),
  /** `names`: each name in the plan and the ticker it became. */
  targets_resolved: z
    .object({ names: z.record(z.string(), z.string()).default({}) })
    .nullish(),
})

export const explanationSchema = z.object({
  text: z.string(),
  checks: z.object({
    missing_traded_tickers: z.array(z.string()),
    unknown_tickers_mentioned: z.array(z.string()),
    forbidden_phrases: z.array(z.string()),
    has_disclaimer: z.boolean(),
  }),
  ai: aiMetaSchema,
})

export const CHAT_BLOCKS = ["risk", "risk_sources", "trades", "mix"] as const

export const chatReplySchema = z.object({
  answer: z.string(),
  show: z.array(z.enum(CHAT_BLOCKS)).default([]),
  checks: z.object({
    forbidden_phrases: z.array(z.string()),
    unknown_tickers_mentioned: z.array(z.string()),
  }),
  ai: aiMetaSchema,
  recommendation: recommendationSchema,
})

const severitySchema = z.enum(["attention", "info", "ok"])

/** The insights the app has words for (rocca-engine/engine/checkup.py). */
const knownInsightSchema = z.discriminatedUnion("code", [
  z.object({
    code: z.enum(["risk_above_plan", "risk_below_plan", "risk_on_plan"]),
    severity: severitySchema,
    params: z.object({
      current_vol: fraction.nonnegative(),
      plan_vol: fraction.positive(),
    }),
  }),
  z.object({
    code: z.literal("concentrated"),
    severity: severitySchema,
    params: z.object({
      ticker: z.string().min(1),
      weight: fraction.nonnegative(),
      risk_share: fraction.nonnegative(),
      cap: fraction.nonnegative(),
      cap_is_yours: z.boolean(),
    }),
  }),
  z.object({
    code: z.literal("few_holdings"),
    severity: severitySchema,
    params: z.object({
      effective_n: z.number().finite().nonnegative(),
      plan_effective_n: z.number().finite().nonnegative(),
    }),
  }),
  z.object({
    code: z.literal("high_cash"),
    severity: severitySchema,
    params: z.object({
      cash_weight: fraction.nonnegative(),
      plan_cash_weight: fraction.nonnegative(),
    }),
  }),
  z.object({ code: z.literal("on_plan"), severity: severitySchema }),
])

/**
 * Insights we can't read (a new engine code, a bad number) are dropped one
 * by one: the rest of the check-up still shows, never a raw code.
 */
const insightsSchema = z
  .array(z.unknown())
  .default([])
  .transform((items) =>
    items.flatMap((item) => {
      const parsed = knownInsightSchema.safeParse(item)
      return parsed.success ? [parsed.data] : []
    }),
  )

/** POST /checkup: a short read of the portfolio, with the full recommendation. */
export const checkupSchema = z.object({
  status: z.string(),
  /** Null when `status` isn't "ok". */
  level: z.enum(["on_track", "worth_a_look", "needs_attention"]).nullish(),
  insights: insightsSchema,
  recommendation: recommendationSchema,
})

export const healthSchema = z.object({
  ai_tier: z.enum(["free", "paid", "local", "none"]),
})

export const errorBodySchema = z.object({
  code: z.string().optional(),
  retry_after_seconds: z.number().nonnegative().nullish(),
})

export type EngineRecommendation = z.infer<typeof recommendationSchema>
export type EngineExplanation = z.infer<typeof explanationSchema>
export type EngineChatReply = z.infer<typeof chatReplySchema>
export type EngineHealth = z.infer<typeof healthSchema>
export type EngineCheckup = z.infer<typeof checkupSchema>
export type EngineInsight = z.infer<typeof knownInsightSchema>
export type EngineAiMeta = z.infer<typeof aiMetaSchema>
export type ChatBlock = (typeof CHAT_BLOCKS)[number]
