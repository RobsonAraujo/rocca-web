import type { Metadata } from "next"

import { AuthShell } from "@/features/auth"

export const metadata: Metadata = {
  // Nothing to find here before launch.
  robots: { index: false, follow: false },
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AuthShell>{children}</AuthShell>
}
