import type { Metadata } from "next"

import { routes } from "@/config/routes"
import { AuthCard, authContent, ForgotPasswordForm } from "@/features/auth"
import { getServerEnv } from "@/lib/env"

export const metadata: Metadata = { title: "Reset your password" }

export default function ForgotPasswordPage() {
  const copy = authContent.forgotPassword
  return (
    <AuthCard
      title={copy.title}
      description={copy.description}
      footer={{
        text: copy.footer,
        linkLabel: copy.footerLink,
        href: routes.signIn,
      }}
    >
      <ForgotPasswordForm captchaSiteKey={getServerEnv().TURNSTILE_SITE_KEY} />
    </AuthCard>
  )
}
