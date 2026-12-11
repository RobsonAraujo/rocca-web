import { siteConfig } from "@/config/site"
import type { Tone } from "@/components/product/tone"

import type { FeedbackCode } from "./feedback"
import type { NotModelledReason, ReasonCode, RiskProfile } from "./types"

const name = siteConfig.name

/**
 * PLACEHOLDER, pending legal review (CLAUDE.md: don't write legal text).
 * Built from the app's existing "Not investment advice" line and the
 * engine's own closing sentence. One place, so legal can replace it.
 */
export const PROPOSAL_DISCLAIMER = `Not investment advice. ${name} is not a registered investment adviser. These are proposals from a model; review them before placing any order. Investing involves risk, including possible loss of principal.`

/** Steps the server goes through, on a schedule (see WorkingSteps). */
const proposeSteps = [
  { label: "Reading your accounts", at: 0 },
  { label: "Measuring risk across 3 years of prices", at: 1.5 },
  { label: "Building trades", at: 3 },
] as const

/** Under AI controls when the engine runs on a free tier. */
export const FREE_TIER_NOTE =
  "Beta · free AI tier · answers can take up to a minute."

/** Beside "Stop waiting" for AI requests. */
export const STOP_AI_NOTE = "It still counts toward today's questions."

/** For AI answers: the same start, then the wait on the AI provider. */
export const aiSteps = [
  { label: "Reading your accounts", at: 0 },
  { label: "Measuring risk", at: 2 },
  { label: "Writing your answer", at: 4 },
] as const

/** Plain notices as an AI wait grows. Free tier: we wait our turn. */
export const aiNotices = {
  free: [
    {
      after: 10,
      text: "Our AI runs on a free tier during beta. When it's busy we wait for our turn. This can take up to a minute.",
    },
    { after: 60, text: "Almost there, still waiting on the AI provider." },
  ],
  other: [
    { after: 15, text: "Taking longer than usual…" },
    { after: 60, text: "Almost there, still waiting on the AI provider." },
  ],
} as const

export const reasonContent: Record<
  ReasonCode,
  { label: string; tone: Tone; explain: string }
> = {
  locked_by_user: {
    label: "You locked it",
    tone: "control",
    explain: "It's on your never-trade list, so it stays as it is.",
  },
  exceeds_user_limit: {
    label: "Above your limit",
    tone: "control",
    explain: "It's a bigger share of your money than the limit in your plan.",
  },
  exceeds_max_position_size: {
    label: "Too big a share",
    tone: "attention",
    explain:
      "One holding this large means one bad day for it is a bad day for you.",
  },
  high_risk_contribution: {
    label: "Drives a lot of your risk",
    tone: "attention",
    explain:
      "Its share of your risk is much bigger than its share of your money.",
  },
  strong_recent_trend: {
    label: "Strong recent trend",
    tone: "learn",
    explain:
      "Its price rose more than most over the past year. Trends can reverse.",
  },
  weak_recent_trend: {
    label: "Weak recent trend",
    tone: "learn",
    explain:
      "Its price lagged most others over the past year. Trends can reverse.",
  },
  positive_news_flow: {
    label: "Positive news lately",
    tone: "learn",
    explain:
      "Recent headlines about it lean positive. News is noisy, so it weighs little.",
  },
  negative_news_flow: {
    label: "Negative news lately",
    tone: "learn",
    explain:
      "Recent headlines about it lean negative. News is noisy, so it weighs little.",
  },
  elevated_event_risk: {
    label: "Event coming up",
    tone: "attention",
    explain: "An event like earnings is near, when prices tend to swing more.",
  },
  adds_diversification: {
    label: "Spreads your risk",
    tone: "brand",
    explain:
      "It moves differently from what you own, so your risk is less concentrated.",
  },
  rebalance_to_target: {
    label: "Back to your plan",
    tone: "control",
    explain: "It moves this holding toward the share you set in your plan.",
  },
  not_in_target_allocation: {
    label: "Not in your plan",
    tone: "control",
    explain:
      "Your plan has no target for it, and it's set to sell what's outside the plan.",
  },
  model_tilt_within_tolerance: {
    label: "Small tilt",
    tone: "learn",
    explain:
      "The model leans a little off your target, staying inside your range.",
  },
  change_below_trade_threshold: {
    label: "Too small to trade",
    tone: "learn",
    explain: "The change would be so small it isn't worth an order.",
  },
  insufficient_price_history: {
    label: "Not enough history",
    tone: "attention",
    explain:
      "We don't have enough price history to model it yet, so it stays as it is.",
  },
}

export const notModelledContent: Record<NotModelledReason, string> = {
  no_prices: "no price history yet",
  short_history: "too little price history",
  crypto: "crypto isn't modelled",
  option: "options aren't modelled",
  bond: "individual bonds aren't modelled",
  other_currency: "not in US dollars",
  no_quantity: "the brokerage didn't say how many shares",
}

export const riskProfileContent: Record<
  RiskProfile,
  { label: string; swing: string; description: string }
> = {
  conservative: {
    label: "Conservative",
    swing: "~6.5%",
    description: "Smaller swings. More bonds and cash.",
  },
  moderate: {
    label: "Moderate",
    swing: "~11%",
    description: "A balance of growth and steadiness.",
  },
  aggressive: {
    label: "Aggressive",
    swing: "~16%",
    description: "Bigger swings for more growth potential.",
  },
}

export const rebalanceContent = {
  metadataTitle: "Rebalance",
  eyebrow: "Rebalance",
  title: "Rebalance to your plan",
  lede: `${name} measures how risky your portfolio is, then proposes trades that bring it back to your plan.`,
  nothingTraded: "Nothing is traded. You place any orders at your broker.",
  scopeLabel: "Accounts",
  allAccounts: "All accounts",
  paperAccounts: "All paper accounts",
  run: "Run proposal",
  runAgain: "Run again",
  plan: {
    label: "Your plan",
    edit: "Edit plan",
    model: (profile: string) => `${profile} · ${name} picks the mix`,
    targets: (profile: string, count: number) =>
      `${profile} · your mix of ${count} ${count === 1 ? "target" : "targets"}`,
    defaults: "Default plan: Moderate, Rocca picks the mix",
  },
  idle: {
    title: "Ready when you are",
    body: `${name} reads your accounts live, measures risk over 3 years of prices, and proposes trades to match your plan. It takes a few seconds. Nothing is saved and nothing is traded.`,
  },
  proposeSteps,
  proposeNotices: [
    { after: 10, text: "Taking longer than usual…" },
    {
      after: 20,
      text: "Our engine may be waking up (beta hosting sleeps when idle). Hang on a few more seconds.",
    },
  ],
  verdict: {
    lowers: (from: string, to: string) =>
      `This proposal lowers your yearly swing from ${from} to ${to}`,
    raises: (from: string, to: string) =>
      `This proposal raises your yearly swing from ${from} to ${to}, toward your plan`,
    same: (value: string) => `Your yearly swing stays about ${value}`,
    noTrades: "Your portfolio already matches your plan. No trades needed.",
    summary: (trades: number, moved: string) =>
      `${trades} ${trades === 1 ? "trade" : "trades"} · ${moved} moved`,
    asOf: (date: string) => `prices as of ${date}`,
  },
  risk: {
    eyebrow: "Risk",
    heading: "How the risk changes",
    before: "Now",
    after: "After",
    metrics: {
      yearlySwing: {
        label: "Yearly swing",
        explain:
          "How much the portfolio's value typically moves up or down in a year (annualised volatility). Lower means a steadier ride.",
      },
      spread: {
        label: "Spread of risk",
        explain:
          "How many equal-sized holdings your risk behaves like. Higher means it's less concentrated in one or two names.",
      },
      cash: {
        label: "Cash",
        explain: "The share of the money not invested.",
      },
    },
  },
  sources: {
    eyebrow: "Risk sources",
    heading: "Where your risk comes from",
    caption:
      "Each holding's share of your invested money next to its share of your risk, today.",
    money: "Money",
    risk: "Risk",
    row: (ticker: string, money: string, risk: string) =>
      `${ticker}: ${money} of your money, ${risk} of your risk`,
  },
  trades: {
    eyebrow: "Trades",
    heading: "Proposed trades",
    buy: "Buy",
    sell: "Sell",
    shares: (shares: string) => `${shares} sh`,
    at: (price: string) => `at ~${price}`,
    weights: "Share of portfolio",
    now: "Now",
    target: "Your target",
    after: "After",
    news: "Headlines the model read",
    why: "Why",
    copy: "Copy trade list",
    copied: "Trade list copied",
    copyFailed: "Couldn't copy. Select the list and copy it instead.",
    holdsHeading: "Kept as they are",
  },
  mix: {
    eyebrow: "Mix",
    heading: "Your mix, before and after",
    before: "Now",
    after: "After trades",
    label: (when: string, parts: string) => `${when}: ${parts}`,
  },
  coverage: {
    title: "Not in this proposal",
    notModelled: (items: string) => `Left out: ${items}.`,
    fetching: (tickers: string) =>
      `We're fetching price history for ${tickers} on our free data plan. This takes a few minutes; run the proposal again to include them.`,
    accountsLeftOut: (count: number) =>
      `${count} ${count === 1 ? "account" : "accounts"} couldn't be read right now and ${count === 1 ? "is" : "are"} left out.`,
  },
  insufficient: {
    title: "Not enough price history yet",
    body: "We couldn't model any of your holdings yet. If we just started fetching their prices, try again in a few minutes.",
  },
  method: {
    heading: "How this was calculated",
    profile: "Risk profile",
    mode: "Mix",
    modeTargets: "Your targets",
    modeModel: `${name} picks the mix`,
    asOf: "Prices as of",
    resolved: "Your targets became",
    notes: "Model notes",
  },
  take: {
    heading: `${name}'s take`,
    beta: "Beta · AI",
    ask: "Explain this proposal",
    simple: "Explain simply",
    off: "Turn on AI in Ask Rocca on your dashboard to get a written summary.",
    flagged:
      "The summary didn't pass our checks, so we're not showing it. The numbers above are unaffected.",
    timing: (seconds: number, tier: string) =>
      `Answered in ${seconds} s · ${tier} AI tier`,
  },
  disclaimer: PROPOSAL_DISCLAIMER,
  unavailable: {
    title: "Proposals are off right now",
    body: "The proposal engine isn't set up on this server. Your accounts still show on the dashboard.",
  },
  feedback: {
    signed_out: {
      title: "You're signed out",
      body: "Sign in again to continue.",
    },
    invalid: {
      title: "Something's off with that request",
      body: "Refresh the page and try again.",
    },
    engine_unavailable: {
      title: "Our proposal engine is unavailable",
      body: "It may be restarting. Try again in a minute.",
    },
    brokerage_unavailable: {
      title: "We couldn't read your accounts",
      body: "Your brokerage connection didn't answer. Try again in a minute.",
    },
    not_connected: {
      title: "Connect a brokerage first",
      body: `${name} needs your holdings to propose anything.`,
    },
    account_not_found: {
      title: "We can't find that account",
      body: "It may have been disconnected. Pick another account.",
    },
    holdings_unavailable: {
      title: "Your holdings didn't load",
      body: "None of the accounts in this selection could be read right now. Try again in a minute.",
    },
    prices_missing: {
      title: "Prices are still loading on our side",
      body: "Try again in a few minutes.",
    },
    ai_off: {
      title: "AI is off",
      body: "Turn on AI in Ask Rocca to get answers.",
    },
    quota: {
      title: "You've reached today's limit",
      body: "You've used today's AI questions. They reset at midnight UTC.",
    },
    ai_rate_limited: {
      title: "Our free AI tier hit its limit for now",
      body: "Try again in a few minutes. Proposals on the Rebalance page work without AI.",
    },
    ai_not_configured: {
      title: "AI isn't set up right now",
      body: "Proposals on the Rebalance page still work without it.",
    },
    ai_error: {
      title: "The AI provider had a problem",
      body: "Try again in a moment.",
    },
    timeout: {
      title: "This took too long",
      body: "Try again. If it keeps happening, the AI provider may be overloaded.",
    },
    offline: {
      title: "You seem to be offline",
      body: "Check your connection and try again.",
    },
    generic: {
      title: "Something went wrong on our side",
      body: "Try again in a moment.",
    },
  } satisfies Record<FeedbackCode, { title: string; body: string }>,
  retryIn: (wait: string) => `The provider asked us to wait ${wait}.`,
  retry: "Try again",
  connect: "Connect a brokerage",
  goRebalance: "Open Rebalance",
} as const

export const planContent = {
  metadataTitle: "Your plan",
  eyebrow: "Plan",
  title: "Your plan",
  lede: `What ${name} follows when it proposes trades. You can change it any time; nothing is traded either way.`,
  risk: {
    legend: "Risk profile",
    swing: "typical yearly swing",
  },
  mode: {
    legend: "Mix",
    model: `Let ${name} pick the mix`,
    modelHint:
      "A diversified mix of US stocks, world stocks, bonds and gold (VTI, VXUS, BND, GLD), sized to your risk profile.",
    targets: "Follow my target mix",
    targetsHint:
      "Set the share you want in each fund or stock. What's left stays in cash.",
  },
  targets: {
    legend: "Targets",
    name: "Fund or ticker",
    namePlaceholder: "S&P 500, Bonds, NVDA…",
    percent: "Share",
    add: "Add target",
    remove: (target: string) => `Remove ${target || "this target"}`,
    cash: "Cash",
    total: (percent: string) => `${percent} assigned`,
    names:
      "Names we understand: S&P 500, Nasdaq 100, Total market, International, Bonds, Gold, or any US ticker.",
    mixLabel: (parts: string) => `Your target mix: ${parts}`,
  },
  rules: {
    legend: "Rules",
    maxWeight: "Most in any one holding",
    maxWeightDefault: "Default (25%)",
    untargeted: "Holdings outside your targets",
    untargetedSell: "Sell them",
    untargetedKeep: "Keep them",
    locked: "Never trade",
    lockedPlaceholder: "Add a ticker, e.g. AAPL",
    lockedAdd: "Add",
    lockedRemove: (ticker: string) => `Stop locking ${ticker}`,
    lockedHint: "Rocca won't propose buying or selling these.",
  },
  save: "Save plan",
  saving: "Saving…",
  saved: "Plan saved",
  savedAt: (date: string) => `Last saved ${date}`,
  errors: {
    signedOut: "You're signed out. Sign in again to save your plan.",
    invalid: "Check the highlighted fields.",
    generic: "We couldn't save your plan. Try again.",
  },
} as const
