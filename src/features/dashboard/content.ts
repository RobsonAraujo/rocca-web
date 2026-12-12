import { siteConfig } from "@/config/site"

const name = siteConfig.name

export const dashboardContent = {
  metadataTitle: "Dashboard",
  // The app chrome: where you can go and what Rocca is allowed to do.
  shell: {
    navLabel: "Main",
    nav: {
      overview: "Overview",
      plan: "Plan",
      connect: "Connect",
    },
    mode: "Read-only",
    modeDescription: `${name} can read your accounts. It can't trade or move money.`,
  },
  greeting: (name: string | null) => (name ? `Welcome, ${name}` : "Welcome"),
  // 🚩 Positioning: "portfolio manager" reads as investment advice, which
  // needs an RIA before launch (docs/red-flags.md). Our words, not a copy
  // of anyone's tagline.
  tagline: `Your AI portfolio manager · Beta`,
  // 🚩 Promises an always-on manager (alerts, tax, goals, bank, confirm-
  // and-place): SnapTrade rule 5, TCPA, RIA — docs/red-flags.md, item 5.
  // Short titles + one line each; nothing here calls an API.
  tomorrow: {
    badge: "Coming soon",
    label: "See where we're going",
    title: "See where we're going",
    items: [
      {
        title: "Morning brief",
        body: `A short message when something in your portfolio needs a look, by text or in the app. You choose when ${name} may message you.`,
      },
      {
        title: "Confirm & place",
        body: `${name} places the moves at your broker after you confirm.`,
      },
      {
        title: "Tax-smart account",
        body: "Same move, different account: prefers the place that keeps more when it can.",
      },
      {
        title: "Goals",
        body: "Track what the money is for, and size moves with that in mind.",
      },
      {
        title: "All your money",
        body: "Brokerage and bank in one picture. Your money stays where it is.",
      },
    ],
  },
  /** The home's four steps, one at a time. Labels stay short: they sit in a row. */
  path: {
    label: "Your path",
    steps: {
      connect: "Connect",
      plan: "Set your plan",
      checkup: "Check-up",
      move: "Your move",
    },
    done: "done",
    connect: "Connect a brokerage",
    plan: "Set my plan",
  },
  // The agent's chat surface. It states what's true today and invents no
  // advice: answers come from the engine's numbers and only run when the
  // user asks (docs/snaptrade-rules.md, rule 5). AI is a beta exception to
  // rule 3: off until the user turns it on.
  guide: {
    title: `Ask ${name}`,
    loading: `Loading Ask ${name}…`,
    /** The phone tab bar's item that opens the chat. */
    tab: "Ask",
    open: `Open Ask ${name}`,
    newChat: "New chat",
    close: "Close",
    /** Earlier conversations, kept in this tab only (never stored). */
    history: {
      label: "Conversations",
      show: "History",
      empty: "Your conversations show up here.",
      // Why they don't survive a reload, in plain words. Must stay true:
      // answers carry portfolio numbers, which we don't store
      // (docs/snaptrade-rules.md, rule 2).
      note: "Beta: conversations stay in this tab only and clear when you reload the page. We don't save anything about your accounts.",
      answering: "Answering",
      remove: (title: string) => `Delete “${title}”`,
    },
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
      ai: {
        label: "AI · Beta",
        switchLabel: "AI answers (beta)",
        infoLabel: "About AI answers",
        info: "Beta test only. Turning this on sends your holdings to our AI provider. We're waiting on SnapTrade's written approval before launch.",
      },
    },
    turnedOn: "AI answers on (beta)",
    turnedOff: "AI answers off",
    switchFailed: "We couldn't change AI answers. Try again.",
    /** Opening bubble: capability only, never a portfolio claim. */
    intro: (firstName: string | null) =>
      firstName
        ? `Hi ${firstName} — ask me about your accounts in plain English. I answer from your live holdings and the model's numbers, and I can't trade.`
        : `Ask me about your accounts in plain English. I answer from your live holdings and the model's numbers, and I can't trade.`,
    aiOff: "Turn on AI at the top to ask questions (beta).",
    unavailable: "Answers are off on this server right now.",
    inputLabel: "Your question",
    placeholder: `Ask ${name} about your accounts…`,
    placeholderOff: "Turn on AI to ask…",
    send: "Send",
    attach: "Attach a statement",
    voice: "Ask out loud",
    explainSimply: "Explain simply",
    soon: "Coming soon",
    footnote: `Beta · ${name} answers from your accounts · Not investment advice`,
    conversationLabel: "Conversation",
    you: "You",
    startersLabel: "Questions to start with",
    starters: [
      "How risky is my portfolio?",
      "What's driving my risk?",
      "What should I do first?",
      "What's in my accounts?",
    ],
    /** When the engine's checks flag the AI's wording. */
    fallbackAnswer:
      "I couldn't word that answer safely, so I'm not showing it. The numbers below come straight from the model.",
    seeProposal: "See your check-up",
    stopped: "Stopped waiting. The question still counts toward today's limit.",
    answeredIn: (seconds: number, tier: string) =>
      `Answered in ${seconds} s · ${tier} AI tier`,
  },
  error: {
    title: "We couldn't load your dashboard",
    description: "Something went wrong on our side. Please try again.",
    retry: "Try again",
  },
} as const
