import { AppShell } from "@/components/layout/app-shell"
import { routes } from "@/config/routes"

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AppShell homeHref={routes.home}>{children}</AppShell>
}
