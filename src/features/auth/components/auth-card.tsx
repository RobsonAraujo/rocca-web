import Link from "next/link"

import { LogoMark } from "@/components/layout/logo"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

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
      <Card className="gap-6 shadow-soft [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
        <CardHeader>
          <LogoMark className="mb-4 size-10" />
          <CardTitle className="text-2xl font-semibold tracking-tight">
            <h1>{title}</h1>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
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
