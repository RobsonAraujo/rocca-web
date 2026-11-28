import type { Metadata } from "next"

import { routes } from "@/config/routes"
import { AuthCard, authContent, SignInForm } from "@/features/auth"

export const metadata: Metadata = { title: "Sign in" }

export default function SignInPage() {
  const copy = authContent.signIn
  return (
    <AuthCard
      title={copy.title}
      description={copy.description}
      footer={{
        text: copy.footer,
        linkLabel: copy.footerLink,
        href: routes.signUp,
      }}
    >
      <SignInForm />
    </AuthCard>
  )
}
