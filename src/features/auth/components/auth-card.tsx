import Link from "next/link"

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

/**
 * The frame every auth page shares: heading, form, and a way out. On a
 * phone the form sits straight on the page, like a native sign-in screen;
 * from tablets up it rests on a card. The logo is in the layout's header.
 */
export function AuthCard({
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div className="w-full max-w-sm sm:max-w-md">
      <Card className="gap-7 overflow-visible bg-transparent ring-0 [--card-spacing:--spacing(0)] sm:bg-card sm:shadow-soft sm:ring-1 sm:data-[size=default]:[--card-spacing:--spacing(9)]">
        <CardHeader className="gap-2">
          <CardTitle className="text-section">
            <h1>{title}</h1>
          </CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
      {footer && (
        <p className="mt-8 text-center text-sm text-muted-foreground sm:mt-6">
          {footer.text}{" "}
          <Link
            href={footer.href}
            className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {footer.linkLabel}
          </Link>
        </p>
      )}
    </div>
  )
}
