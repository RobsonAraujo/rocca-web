import Link from "next/link"

import { cn } from "@/lib/utils"

import { AppNav, AppTabBar, type NavItem } from "./app-nav"
import { BrandLogo } from "./logo"

type AppShellProps = {
  /** Where the logo leads: the app's home. */
  homeHref: string
  /** Main destinations: header links on wide screens, a tab bar on phones. */
  nav?: readonly NavItem[]
  /** Accessible name for the navigation landmark. */
  navLabel?: string
  /** A short state shown as a chip beside the account, e.g. the agent's mode. */
  status?: React.ReactNode
  /** Right end of the header, e.g. the account menu. */
  actions?: React.ReactNode
  /** An AppTabButton in the middle of the phone tab bar, e.g. "Ask". */
  tabAction?: React.ReactNode
  children: React.ReactNode
}

/**
 * Chrome for the signed-in app and the legal pages: a header split into
 * ruled cells (the logo, the sections with the current one underlined, the
 * status and the account), like the landing's; on phones, a bottom tab bar
 * like a native app. Knows nothing about users or features: the route
 * layout composes it with the pieces it needs.
 *
 * `--app-inset-bottom` is the room the tab bar takes, so sticky actions in
 * a page can sit just above it (`bottom-(--app-inset-bottom)`).
 */
export function AppShell({
  homeHref,
  nav,
  navLabel = "Main",
  status,
  actions,
  tabAction,
  children,
}: AppShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-full flex-1 flex-col bg-background [--app-inset-bottom:0px]",
        nav &&
          "max-sm:[--app-inset-bottom:calc(3.5rem+env(safe-area-inset-bottom))]",
      )}
    >
      <header className="sticky top-0 z-30 border-b bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-stretch px-4 sm:px-6">
          <Link
            href={homeHref}
            className={cn(
              "flex items-center pr-5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
              nav && "sm:border-r",
            )}
          >
            <BrandLogo />
          </Link>
          {nav && (
            <AppNav items={nav} label={navLabel} className="hidden sm:flex" />
          )}
          <div className="ml-auto flex items-stretch">
            {status && (
              <div className="flex items-center pr-3 sm:border-l sm:px-4">
                {status}
              </div>
            )}
            {actions && (
              <div className="flex items-center sm:border-l sm:pl-4">
                {actions}
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-[calc(var(--app-inset-bottom)+3rem)] sm:px-6 sm:pt-10">
        {children}
      </main>
      {nav && (
        <AppTabBar
          items={nav}
          label={navLabel}
          action={tabAction}
          className="sm:hidden"
        />
      )}
    </div>
  )
}
