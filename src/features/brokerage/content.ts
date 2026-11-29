import { siteConfig } from "@/config/site"

const name = siteConfig.name

/*
 * Copy for brokerage connections. The consent text states facts only (what
 * SnapTrade does, what we can and can't do) and must stay true to
 * docs/snaptrade-rules.md. The repo owner approves any change to it.
 */
export const brokerageContent = {
  connect: {
    metadataTitle: "Connect a brokerage",
    title: "Connect a brokerage",
    intro: `${name} connects to your brokerage through SnapTrade, a third-party service. You'll sign in to your brokerage on SnapTrade's page, not on ${name}.`,
    points: [
      "Read-only: we can see your accounts, balances and positions. We can't place trades or move money.",
      `${name} never sees your brokerage username or password.`,
      `${name} doesn't keep a copy of your portfolio. It's read from your brokerage each time you open it.`,
      "You can disconnect at any time.",
    ],
    agree: {
      before: "I agree to SnapTrade's ",
      link: "End User Terms",
      after: ".",
    },
    privacy: {
      before: "Read our ",
      link: "Privacy Policy",
      after: ` to see what ${name} stores.`,
    },
    opensInNewTab: "(opens in a new tab)",
    // SnapTrade's terms ask for this button, separate from the checkbox.
    submitFirstTime: "Agree and Continue",
    submitAgain: "Continue to SnapTrade",
    pending: "Opening SnapTrade…",
    back: "Back to dashboard",
  },
  unavailable: {
    title: "Brokerage connections aren't available right now",
    description: "Please try again later.",
  },
  errors: {
    signedOut: "Your session ended. Sign in again to connect a brokerage.",
    invalid: "Something was off with that request. Please try again.",
    consentRequired: "To continue, agree to SnapTrade's End User Terms.",
    notFound: "We couldn't find that connection. Try connecting again.",
    unavailable: "Brokerage connections aren't available right now.",
    generic: "We couldn't reach SnapTrade. Please try again in a minute.",
  },
  pageError: {
    title: "We couldn't load this page",
    description: "Something went wrong on our side. Please try again.",
    retry: "Try again",
  },
} as const
