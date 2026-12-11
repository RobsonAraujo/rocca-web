/**
 * Single source of truth for app paths. Links, auth redirects and the proxy
 * read from here, so renaming a route touches one file.
 */
export const routes = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  authCallback: "/auth/callback",
  authConfirm: "/auth/confirm",
  dashboard: "/dashboard",
  connectBrokerage: "/dashboard/brokerages/connect",
  // SnapTrade's Connection Portal sends the user back here.
  brokerageCallback: "/dashboard/brokerages/callback",
  // The dashboard polls it for new SnapTrade events.
  brokerageStatus: "/dashboard/brokerages/status",
  // The engine's proposal for the user's accounts, and the plan it follows.
  rebalance: "/dashboard/rebalance",
  plan: "/dashboard/plan",
  // POSTed by the Rebalance page and the Ask Rocca chat. Need a session.
  rebalanceRun: "/dashboard/rebalance/run",
  rebalanceExplain: "/dashboard/rebalance/explain",
  guideAsk: "/dashboard/guide/ask",
  // Public: SnapTrade posts its webhooks here (signature-checked).
  snaptradeWebhook: "/api/webhooks/snaptrade",
  privacy: "/privacy",
  terms: "/terms",
} as const

/** Where a signed-in user lands when there's no safe `next` path. */
export const DEFAULT_SIGNED_IN_PATH = routes.dashboard

/**
 * Prefixes that need a session. The proxy only redirects optimistically:
 * every page under them still verifies the session itself.
 */
export const PROTECTED_PATH_PREFIXES = [routes.dashboard] as const

/** Pages for signed-out visitors. A signed-in user is sent to the app. */
export const GUEST_ONLY_PATHS = [
  routes.signIn,
  routes.signUp,
  routes.forgotPassword,
] as const

/**
 * Pages that read a session without requiring one. Reset password runs on the
 * recovery session from the email link, so it must not bounce either way.
 */
export const SESSION_AWARE_PATHS = [routes.resetPassword] as const
