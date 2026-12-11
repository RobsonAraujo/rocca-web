export const RISK_PROFILES = ["conservative", "moderate", "aggressive"] as const

/** The scope value for every account the dashboard adds up. */
export const ALL_ACCOUNTS = "all"

/**
 * 🚩 Demo exception (docs/red-flags.md): the home runs the check-up as it
 * opens, before the user asks. SnapTrade rule 5 allows analysis only on
 * request until they confirm in writing. Set to false before launch without
 * that confirmation: the home then shows a one-tap "Check my portfolio".
 */
export const AUTO_CHECKUP: boolean = true

/**
 * The swing band the check-up calls "on plan", as a share of the plan's
 * swing. Mirrors RISK_BELOW_RATIO / RISK_ABOVE_RATIO in rocca-engine's
 * engine/checkup.py: change both together.
 */
export const PLAN_SWING_BAND = { low: 0.6, high: 1.25 } as const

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
