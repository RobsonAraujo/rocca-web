import type { Metadata } from "next"

import { routes } from "@/config/routes"
import { AuthCard, authContent, ResetPasswordForm } from "@/features/auth"

export const metadata: Metadata = { title: "Choose a new password" }

/**
 * Opened from the reset email (via /auth/confirm). The page is static; the
 * action checks the recovery session when the form is sent.
 */
export default function ResetPasswordPage() {
  const copy = authContent.resetPassword
  return (
    <AuthCard
      title={copy.title}
      description={copy.description}
      footer={{
        text: copy.footer,
        linkLabel: copy.footerLink,
        href: routes.forgotPassword,
      }}
    >
      <ResetPasswordForm />
    </AuthCard>
  )
}
