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
  // Static product previews only; nothing here calls an API.
  tomorrow: {
    badge: "Coming soon",
    eyebrow: "Tomorrow",
    /** Closed accordion trigger: only people who want the roadmap open it. */
    trigger: "See where we're going",
    title: "Where Rocca is going",
    lede: `Today ${name} reads your accounts and proposes moves. Next it stays with you — briefs, places with your OK, picks the tax-smart account, and tracks the goals that money is for.`,
    label: "See where we're going",
    moments: {
      brief: {
        title: "Morning brief",
        body: "A short check-in when something in your portfolio needs a look — on your phone or in the app. Not a feed: one clear ping.",
        message: "Cash is 68%. Three moves ready when you are.",
        details: [
          "Compared your accounts with your plan overnight",
          "Cash sat idle above your target",
          "Biggest move: buy BND to lower concentration",
        ],
        note: `You choose when ${name} may text. Nothing runs from a brief alone.`,
        demo: {
          from: name,
          time: "7:42 AM",
          reply: "See moves",
        },
      },
      place: {
        title: "Confirm & place",
        body: `After you review the moves, ${name} places them at your broker — only after you confirm, in the app or by text.`,
        steps: [
          "You review the ordered list of buys and sells",
          `${name} sends a confirm request (app or text)`,
          "Orders go to your brokerage in your name",
        ],
        byText: "Confirm by text",
        inApp: "Confirm in app",
        note: "Read-only until you turn trading on. Step-up confirmation every time.",
        demo: {
          heading: "Place 3 moves?",
          lines: [
            { side: "Buy", detail: "206 BND", amount: "$14,650" },
            { side: "Buy", detail: "36 VTI", amount: "$12,832" },
            { side: "Sell", detail: "5 TSLA", amount: "$1,431" },
          ],
        },
      },
      tax: {
        title: "Tax-smart account",
        body: `Same move, different account: ${name} prefers the place that keeps more of the gain when it can.`,
        trade: "Buy 36 VTI",
        account: "Roth IRA",
        estimate: "Est. tax $0",
        comparison: "vs. ~$765 in taxable brokerage",
        why: "Long-term buys that fit go in tax-advantaged accounts first when you have room.",
        demo: {
          pick: "Rocca picks",
          taxable: "Taxable",
          taxableTax: "~$765 tax",
        },
      },
      goals: {
        title: "Goals",
        body: `Your plan isn't only risk — it's what the money is for. ${name} tracks progress and sizes moves with that in mind.`,
        goal: "House down payment",
        when: "2030",
        status: "On track",
        saved: "$42,000 saved",
        target: "$80,000 target",
        progress: "About halfway there",
        pace: "At this pace, you're ~6 months ahead of the schedule.",
        demo: {
          percent: "53%",
        },
      },
    },
    bank: {
      title: "All your money",
      body: `${name} will look past brokerage alone: connect your bank so cash, bills and investments sit in one picture.`,
      note: `Your money stays at your bank and broker. ${name} reads; it never holds it.`,
      demo: {
        broker: "Brokerage",
        brokerValue: "$54,746",
        bank: "Bank",
        bankValue: "$12,400",
        link: "Linked",
      },
    },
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
