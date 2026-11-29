import type { Metadata } from "next"
import { Suspense } from "react"

import { AppShell } from "@/components/layout/app-shell"
import { Toaster } from "@/components/ui/sonner"
import { routes } from "@/config/routes"
import { AccountMenuSkeleton } from "@/features/account"
import { CurrentAccountMenu } from "@/features/account/server"
import { SignOutButton } from "@/features/auth"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/**
 * The signed-in app. The layout only draws the chrome: it doesn't decide who
 * gets in (layouts don't re-render on navigation). Each page checks the
 * session itself; the account menu streams in behind its own boundary.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      homeHref={routes.dashboard}
      actions={
        <Suspense fallback={<AccountMenuSkeleton />}>
          <CurrentAccountMenu>
            <SignOutButton />
          </CurrentAccountMenu>
        </Suspense>
      }
    >
      {children}
      <Toaster theme="light" position="top-center" />
    </AppShell>
  )
}
