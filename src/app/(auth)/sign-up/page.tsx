import type { Metadata } from "next"

import { routes } from "@/config/routes"
import { AuthCard, authContent, SignUpForm } from "@/features/auth"
import { getServerEnv } from "@/lib/env"

export const metadata: Metadata = { title: "Create your account" }

export default function SignUpPage() {
  const copy = authContent.signUp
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
      <SignUpForm captchaSiteKey={getServerEnv().TURNSTILE_SITE_KEY} />
    </AuthCard>
  )
}
