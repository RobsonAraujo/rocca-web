import Link from "next/link"

import { Logo } from "@/components/layout/logo"

type AppShellProps = {
  /** Where the logo leads: the app's home. */
  homeHref: string
  /** Right side of the header, e.g. the account menu. */
  actions?: React.ReactNode
  /** Below the page, e.g. the legal links. */
  footer?: React.ReactNode
  children: React.ReactNode
}

/**
 * Chrome for the signed-in app and the legal pages. Knows nothing about
 * users or features: the route layout composes it with the pieces it needs.
 * The bar stays on top while scrolling, translucent over the canvas, and
 * clears the notch when the page runs edge to edge on a phone.
 */
export function AppShell({
  homeHref,
  actions,
  footer,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-canvas">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href={homeHref}
            className="-mx-1.5 rounded-md px-1.5 py-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Logo />
          </Link>
          {actions}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-10 sm:px-6 sm:pt-8 lg:pt-10">
        {children}
      </main>
      {footer}
    </div>
  )
}
