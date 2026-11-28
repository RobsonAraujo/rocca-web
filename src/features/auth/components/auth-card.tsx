import Link from "next/link"

import { LogoMark } from "@/components/layout/logo"

type AuthCardProps = {
  title: string
  description: string
  children: React.ReactNode
  footer?: { text: string; linkLabel: string; href: string }
}

/** The frame every auth page shares: mark, heading, form, and a way out. */
export function AuthCard({
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div className="w-full max-w-sm">
      <div className="rounded-2xl bg-card p-6 shadow-soft ring-1 ring-border sm:p-8">
        <LogoMark className="size-10" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6">{children}</div>
      </div>
      {footer && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          {footer.text}{" "}
          <Link
            href={footer.href}
            className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {footer.linkLabel}
          </Link>
        </p>
      )}
    </div>
  )
}
