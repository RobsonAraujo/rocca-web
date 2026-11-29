import type { Metadata, Viewport } from "next"
import { Suspense } from "react"

import { AppShell } from "@/components/layout/app-shell"
import { FooterBar } from "@/components/layout/footer-bar"
import { Toaster } from "@/components/ui/sonner"
import { routes } from "@/config/routes"
import { AccountMenuSkeleton } from "@/features/account"
import { CurrentAccountMenu } from "@/features/account/server"
import { SignOutMenuItem } from "@/features/auth"
import { legalLinks } from "@/features/legal"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  // Keep iOS from turning dollar amounts into phone-number links.
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  // The browser chrome matches the app bar (--background).
  themeColor: "#fbfaf7",
  colorScheme: "light",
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
            <SignOutMenuItem />
          </CurrentAccountMenu>
        </Suspense>
      }
      footer={<FooterBar links={legalLinks} />}
    >
      {children}
      <Toaster theme="light" position="top-center" />
    </AppShell>
  )
}
