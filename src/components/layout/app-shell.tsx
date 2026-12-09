import Link from "next/link"

import { cn } from "@/lib/utils"

import { AppNav, AppTabBar, type NavItem } from "./app-nav"
import { BrandLogo } from "./logo"
import { productionTheme } from "./theme"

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
  children: React.ReactNode
}

/**
 * Chrome for the signed-in app and the legal pages, like a native app: a
 * blurred header with the logo, a segmented nav and the account, over the
 * grouped canvas; on phones, a bottom tab bar. Knows nothing about users or
 * features: the route layout composes it with the pieces it needs.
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
  children,
}: AppShellProps) {
  return (
    <div
      {...productionTheme}
      className={cn(
        "flex min-h-full flex-1 flex-col bg-canvas [--app-inset-bottom:0px]",
        nav &&
          "max-sm:[--app-inset-bottom:calc(3.5rem+env(safe-area-inset-bottom))]",
      )}
    >
      <header className="sticky top-0 z-30 border-b border-foreground/5 bg-canvas/80 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-6">
          <Link
            href={homeHref}
            className="press justify-self-start rounded-lg transition outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <BrandLogo />
          </Link>
          {nav ? (
            <AppNav items={nav} label={navLabel} className="hidden sm:block" />
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2 justify-self-end sm:gap-3">
            {status}
            {actions}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-[calc(var(--app-inset-bottom)+3rem)] sm:px-6 sm:pt-10">
        {children}
      </main>
      {nav && <AppTabBar items={nav} label={navLabel} className="sm:hidden" />}
    </div>
  )
}
