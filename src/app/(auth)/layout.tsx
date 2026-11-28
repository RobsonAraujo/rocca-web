import type { Metadata } from "next"

export const metadata: Metadata = {
  // Nothing to find here before launch.
  robots: { index: false, follow: false },
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-canvas px-4 py-12">
      {children}
    </main>
  )
}
