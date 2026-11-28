import Link from "next/link"

import { Logo } from "@/components/layout/logo"

type AppShellProps = {
  /** Where the logo leads: the app's home. */
  homeHref: string
  /** Right side of the header, e.g. the account menu. */
  actions?: React.ReactNode
  children: React.ReactNode
}

/**
 * Chrome for the signed-in app. Knows nothing about users or features: the
 * route layout composes it with the pieces it needs.
 */
export function AppShell({ homeHref, actions, children }: AppShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-canvas">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href={homeHref}
            className="rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Logo />
          </Link>
          {actions}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  )
}
