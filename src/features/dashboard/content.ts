import { siteConfig } from "@/config/site"

const name = siteConfig.name

export const dashboardContent = {
  metadataTitle: "Dashboard",
  greeting: (name: string | null) => (name ? `Welcome, ${name}` : "Welcome"),
  subtitle: "Your portfolio at a glance.",
  loading: "Loading your dashboard…",
  // The agent's card. It states what's true today and invents no advice:
  // there's no AI yet, and portfolio analysis must stay pull-based
  // (docs/snaptrade-rules.md).
  guide: {
    title: `Your ${name} guide`,
    mode: "Read-only",
    modeLabel: "Mode: read-only",
    body: "I can read your accounts, but I can't trade or move money.",
    next: "Soon you'll be able to ask me about your portfolio in plain English.",
    ask: `Ask ${name}`,
    soon: "Coming soon",
  },
  error: {
    title: "We couldn't load your dashboard",
    description: "Something went wrong on our side. Please try again.",
    retry: "Try again",
  },
} as const
