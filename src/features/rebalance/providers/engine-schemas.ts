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
export type EngineAiMeta = z.infer<typeof aiMetaSchema>
export type ChatBlock = (typeof CHAT_BLOCKS)[number]
