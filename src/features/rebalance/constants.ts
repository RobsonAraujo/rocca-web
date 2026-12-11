export const RISK_PROFILES = ["conservative", "moderate", "aggressive"] as const

/** The scope value for every account the dashboard adds up. */
export const ALL_ACCOUNTS = "all"

/** Why the engine trades or holds an asset (rocca-engine, portfolio_model.py). */
export const REASON_CODES = [
  "locked_by_user",
  "exceeds_user_limit",
  "exceeds_max_position_size",
  "high_risk_contribution",
  "strong_recent_trend",
  "weak_recent_trend",
  "positive_news_flow",
  "negative_news_flow",
  "elevated_event_risk",
  "adds_diversification",
  "rebalance_to_target",
  "not_in_target_allocation",
  "model_tilt_within_tolerance",
  "change_below_trade_threshold",
  "insufficient_price_history",
] as const

/** Plan limits, matched by the database checks (0006_create_investment_plans.sql). */
export const MAX_TARGETS = 20
export const MAX_LOCKED = 50
export const MAX_TARGET_NAME = 40
