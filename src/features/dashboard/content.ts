import { siteConfig } from "@/config/site"

const name = siteConfig.name

export const dashboardContent = {
  metadataTitle: "Dashboard",
  greeting: (name: string | null) => (name ? `Welcome, ${name}` : "Welcome"),
  // The agent's chat surface. It states what's true today and invents no
  // advice: there's no AI yet, and portfolio analysis must stay pull-based
  // (docs/snaptrade-rules.md). Starters are chrome for what's coming, not
  // answers.
  guide: {
    title: `Ask ${name}`,
    mode: "Read-only",
    modeLabel: "Mode: read-only",
    greeting: "What do you want to know about your money?",
    body: "I can read your accounts, but I can't trade or move money.",
    inputLabel: "Your question",
    placeholder: `Ask ${name} about your accounts…`,
    send: "Send",
    soon: "Coming soon",
    soonNote: "answers from your accounts, in plain English",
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
