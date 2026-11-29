import type { Metadata } from "next"
import Link from "next/link"

import { FooterBar } from "@/components/layout/footer-bar"
import { Logo } from "@/components/layout/logo"
import { routes } from "@/config/routes"
import { legalLinks } from "@/features/legal"

export const metadata: Metadata = {
  // Nothing to find here before launch.
  robots: { index: false, follow: false },
}

/**
 * Sign-in, sign-up and password reset: the logo (a way back home), the form
 * in the middle of the page, and the legal links the sign-up refers to.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 pt-[env(safe-area-inset-top)] sm:px-6">
        <Link
          href={routes.home}
          className="-mx-1.5 rounded-md px-1.5 py-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-4 pb-10 sm:items-center sm:py-12">
        {children}
      </main>
      <FooterBar links={legalLinks} />
    </div>
  )
}
