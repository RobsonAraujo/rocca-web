import { siteConfig } from "@/config/site"

const name = siteConfig.name

export const dashboardContent = {
  metadataTitle: "Dashboard",
  // The app chrome: where you can go and what Rocca is allowed to do.
  shell: {
    navLabel: "Main",
    nav: { overview: "Overview", connect: "Connect" },
    mode: "Read-only",
    modeDescription: `${name} can read your accounts. It can't trade or move money.`,
  },
  greeting: (name: string | null) => (name ? `Welcome, ${name}` : "Welcome"),
  // The agent's chat surface. It states what's true today and invents no
  // advice: there's no AI yet, and portfolio analysis must stay pull-based
  // (docs/snaptrade-rules.md). Starters and the sample reply are chrome for
  // what's coming, not answers.
  guide: {
    title: `Ask ${name}`,
    mode: "Read-only",
    modeLabel: "Mode: read-only",
    greeting: "What do you want to know about your money?",
    // What the agent is allowed to do today, as a ruled list. It must stay
    // true: Rocca only reads (docs/decisions/0002).
    permissions: {
      label: `What ${name} can do`,
      on: "On",
      off: "Off",
      rows: [
        { action: "Read", what: "Accounts, positions and cash", on: true },
        { action: "Trade", what: "Place orders", on: false },
        { action: "Move", what: "Transfers and withdrawals", on: false },
      ],
    },
    /** Opening bubble: capability only, never a portfolio claim. */
    intro: (firstName: string | null) =>
      firstName
        ? `Hi ${firstName} — ask me about your accounts in plain English. Chat is almost here; until then I stay read-only.`
        : `Ask me about your accounts in plain English. Chat is almost here; until then I stay read-only.`,
    inputLabel: "Your question",
    placeholder: `Ask ${name} about your accounts…`,
    send: "Send",
    attach: "Attach a statement",
    voice: "Ask out loud",
    explainSimply: "Explain simply",
    soon: "Coming soon",
    soonNote: `${name} answers from your accounts · Not investment advice`,
    starters: [
      "What's in my accounts?",
      "How am I allocated?",
      "What's my biggest holding?",
      "Explain this like I'm new",
    ],
  },
  error: {
    title: "We couldn't load your dashboard",
    description: "Something went wrong on our side. Please try again.",
    retry: "Try again",
  },
} as const
