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
  loading: "Loading your portfolio…",
  empty: {
    title: "See all your investments in one place",
    description: `Link a brokerage account to see your portfolio here. ${name} can only read it: no trades, no transfers.`,
    cta: "Connect a brokerage",
    stepsTitle: "Getting started",
    steps: {
      account: "Create your account",
      connect: "Connect a brokerage",
      ask: `Ask ${name} about your portfolio`,
    },
    done: "Done",
    soon: "Coming soon",
    assurance: `Read-only, and ${name} never sees your brokerage password.`,
  },
  portfolio: {
    title: "Your portfolio",
    totalLabel: "Total value",
    totalCounted: (count: number) =>
      `Across ${count} ${count === 1 ? "account" : "accounts"}`,
    notCounted: (count: number) =>
      `${count} ${count === 1 ? "account isn't" : "accounts aren't"} included`,
    notCountedLabel: "Why aren't some accounts included?",
    notCountedTip:
      "Paper accounts, accounts in other currencies, and accounts with no reported value aren't added to this total.",
    liveNote: `Read live from your brokerage each time you open ${name}. ${name} doesn't keep a copy.`,
    updated: "Updated",
    stats: {
      label: "Portfolio at a glance",
      brokerages: "Brokerages",
      accounts: "Accounts",
      holdings: "Holdings",
    },
    connectAnother: "Connect another brokerage",
    allocation: {
      title: "Where your money is",
      description: "Your investments, by type",
      barLabel: "Your money by type of investment",
      tipLabel: (label: string) => `What does “${label}” mean?`,
      missing: (count: number) =>
        count === 1
          ? "One account's positions couldn't load, so it isn't in this breakdown."
          : `${count} accounts' positions couldn't load, so they aren't in this breakdown.`,
      categories: {
        stocks: { label: "Stocks", tip: "A share of a single company." },
        funds: {
          label: "ETFs & funds",
          tip: "A basket of many investments that you buy as one.",
        },
        bonds: {
          label: "Bonds",
          tip: "A loan to a company or government that pays interest.",
        },
        crypto: {
          label: "Crypto",
          tip: "Digital assets like Bitcoin, held at your brokerage.",
        },
        other: {
          label: "Other",
          tip: "Options and anything else that doesn't fit the groups above.",
        },
        cash: {
          label: "Cash, not invested",
          tip: "Money in your account that isn't invested in anything yet.",
        },
      },
    },
    accounts: {
      title: "Your accounts",
      description: "Select an account to see what's in it.",
    },
    table: {
      title: "Holdings",
      description: (positions: number, accounts: number) =>
        `${positions} ${positions === 1 ? "position" : "positions"} across ${accounts} ${accounts === 1 ? "account" : "accounts"}`,
      empty:
        "No positions yet. Cash shows up here too once your brokerage sends it.",
      filterLabel: "Filter holdings by type",
      all: "All",
      filters: {
        stocks: "Stocks",
        funds: "ETFs & funds",
        bonds: "Bonds",
        crypto: "Crypto",
        other: "Other",
        cash: "Cash",
      },
      searchLabel: "Search holdings",
      searchPlaceholder: "Search by symbol or name",
      caption: "Every holding across the accounts in your total",
      columns: {
        asset: "Asset",
        type: "Type",
        quantity: "Quantity",
        price: "Price",
        value: "Value",
        weight: "Weight",
      },
      sortBy: (column: string) => `Sort by ${column}`,
      cashKind: "Cash",
      accountsCount: (count: number) => `${count} accounts`,
      showAll: (count: number) => `Show all ${count}`,
      showFewer: "Show fewer",
      noMatches: "No holdings match that search.",
      clear: "Clear search and filter",
      excluded: (count: number) =>
        `${count === 1 ? "One account isn't" : `${count} accounts aren't`} in your total (paper or another currency), so ${count === 1 ? "its positions aren't" : "their positions aren't"} listed here. You'll find them under Your accounts.`,
      missing: (count: number) =>
        count === 1
          ? "One account's positions couldn't load, so they aren't listed."
          : `${count} accounts' positions couldn't load, so they aren't listed.`,
    },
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
      cash: "Cash, not invested",
      updated: "Updated",
      paper: "Paper",
      paperLabel: "What's a paper account?",
      paperTip:
        "A practice account with pretend money. It isn't added to your total.",
      notInTotal: "Not in total",
      holdingsUnavailable:
        "We couldn't load this account's positions right now. Try again in a minute.",
      holdingsUnavailableShort: "Positions unavailable right now",
      noPositions: "No positions in this account.",
      loadingPositions: "Loading positions from your brokerage…",
      holdingsCount: (count: number) =>
        `${count} ${count === 1 ? "holding" : "holdings"}`,
      close: "Close",
    },
    holdings: {
      caption: (account: string) => `Positions in ${account}`,
      unknown: "—",
      kinds: {
        stock: "Stock",
        etf: "ETF",
        fund: "Fund",
        crypto: "Crypto",
        option: "Option",
        bond: "Bond",
        other: "Other",
      },
      // "3.5 shares at $182.31": the detail a beginner can skip.
      amount: (quantity: string, unit: "share" | "contract" | "unit") =>
        `${quantity} ${unit}${quantity === "1" ? "" : "s"}`,
      at: (price: string) => `at ${price}`,
    },
  },
  alerts: {
    reconnect: (brokerages: readonly string[]) =>
      brokerages.length === 1
        ? `${brokerages[0]} needs to be reconnected`
        : `${brokerages.length} brokerages need to be reconnected`,
    reconnectHint: "Until then, their accounts may be out of date.",
    review: "Review",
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
    manageLabel: (brokerage: string) => `Manage ${brokerage}`,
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
