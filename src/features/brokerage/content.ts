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
  empty: {
    title: "Connect your first brokerage",
    description: `Link a brokerage account to see your portfolio here. ${name} can only read it: no trades, no transfers.`,
    cta: "Connect a brokerage",
  },
  portfolio: {
    title: "Your portfolio",
    totalLabel: "Total value",
    totalCounted: (count: number) =>
      `Across ${count} ${count === 1 ? "account" : "accounts"}`,
    notCounted: (count: number) =>
      `${count} ${count === 1 ? "account isn't" : "accounts aren't"} included: paper accounts, other currencies, or no value reported.`,
    connectAnother: "Connect another brokerage",
    sync: {
      loadingTitle: "Loading your accounts",
      loadingDescription:
        "We're getting them from your brokerage. This page updates by itself.",
      slowTitle: "This is taking longer than usual",
      slowDescription:
        "Your brokerage hasn't sent everything yet. It'll show up here as soon as it does.",
      refresh: "Refresh",
    },
    account: {
      cash: "Cash",
      value: "Value",
      updated: "Updated",
      paper: "Paper",
      notInTotal: "Not in total",
      holdingsUnavailable:
        "We couldn't load this account's positions right now. Try again in a minute.",
      noPositions: "No positions in this account.",
      loadingPositions: "Loading positions from your brokerage…",
    },
    table: {
      caption: (account: string) => `Positions in ${account}`,
      holding: "Holding",
      quantity: "Quantity",
      price: "Price",
      value: "Value",
      unknown: "—",
    },
  },
  connection: {
    needsReconnect: "Needs reconnect",
    needsReconnectHint: (brokerage: string) =>
      `${brokerage} stopped accepting the connection, so this data may be out of date. Reconnect to refresh it.`,
    degraded: "Delayed",
    degradedHint: (brokerage: string) =>
      `${brokerage} is having trouble right now, so this data may be out of date.`,
    reconnect: "Reconnect",
    reconnectPending: "Opening SnapTrade…",
    disconnect: "Disconnect",
    disconnectPending: "Disconnecting…",
    disconnectLabel: (brokerage: string) => `Disconnect ${brokerage}`,
    reconnectLabel: (brokerage: string) => `Reconnect ${brokerage}`,
    disconnected: "Disconnecting from SnapTrade…",
    disconnectSlow:
      "SnapTrade is still removing this connection. Refresh in a minute.",
    refresh: "Refresh",
    noAccounts: (brokerage: string) =>
      `We didn't find any investment accounts at ${brokerage}.`,
    confirm: {
      title: (brokerage: string) => `Disconnect ${brokerage}?`,
      description: `${name} will stop reading these accounts, and SnapTrade will delete the connection and its account data. You can connect again at any time.`,
      confirm: "Disconnect",
      cancel: "Cancel",
    },
  },
  loadError: {
    title: "We couldn't load your portfolio",
    description:
      "Something went wrong reaching your brokerage. Please try again in a minute.",
  },
  toast: {
    connected:
      "Brokerage connected. Your accounts can take a minute to appear.",
    failed: "We couldn't connect your brokerage. Please try again.",
    cancelled: "Connection cancelled.",
  },
  pageError: {
    title: "We couldn't load this page",
    description: "Something went wrong on our side. Please try again.",
    retry: "Try again",
  },
} as const
