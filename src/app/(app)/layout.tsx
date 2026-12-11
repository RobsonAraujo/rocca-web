import {
  ArrowRightLeftIcon,
  CompassIcon,
  LayoutGridIcon,
  ScaleIcon,
} from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { AppShell } from "@/components/layout/app-shell"
import { Toaster } from "@/components/ui/sonner"
import { routes } from "@/config/routes"
import { AccountMenuSkeleton } from "@/features/account"
import { CurrentAccountMenu } from "@/features/account/server"
import { SignOutButton } from "@/features/auth"
import {
  dashboardContent,
  GuideDialog,
  GuideFab,
  GuidePanelSkeleton,
  GuideProvider,
  GuideTab,
  ModeStatus,
} from "@/features/dashboard"
import { GuideDialogSection } from "@/features/dashboard/server"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

const copy = dashboardContent.shell

const nav = [
  {
    href: routes.dashboard,
    label: copy.nav.overview,
    icon: <LayoutGridIcon />,
  },
  {
    href: routes.rebalance,
    label: copy.nav.rebalance,
    icon: <ScaleIcon />,
  },
  {
    href: routes.plan,
    label: copy.nav.plan,
    icon: <CompassIcon />,
  },
  {
    href: routes.connectBrokerage,
    label: copy.nav.connect,
    icon: <ArrowRightLeftIcon />,
  },
]

/**
 * The signed-in app. The layout only draws the chrome: it doesn't decide who
 * gets in (layouts don't re-render on navigation). Each page checks the
 * session itself; the account menu streams in behind its own boundary.
 *
 * Ask Rocca is part of the chrome, so it opens from any page (the floating
 * button, the phone's "Ask" tab) and its conversation survives navigation.
 * What it reads about the user streams in behind its own boundary.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuideProvider>
      <AppShell
        homeHref={routes.dashboard}
        nav={nav}
        navLabel={copy.navLabel}
        status={<ModeStatus />}
        actions={
          <Suspense fallback={<AccountMenuSkeleton />}>
            <CurrentAccountMenu>
              <SignOutButton />
            </CurrentAccountMenu>
          </Suspense>
        }
        tabAction={<GuideTab />}
      >
        {children}
        <Toaster theme="light" position="top-center" />
      </AppShell>
      <GuideFab />
      <GuideDialog>
        <Suspense fallback={<GuidePanelSkeleton />}>
          <GuideDialogSection />
        </Suspense>
      </GuideDialog>
    </GuideProvider>
  )
}
