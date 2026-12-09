import Link from "next/link"

type AuthCardProps = {
  title: string
  description: string
  children: React.ReactNode
  footer?: { text: string; linkLabel: string; href: string }
}

/**
 * What every auth page shares: a serif heading, the form, and a way out
 * on a rule underneath. No card: the page itself is the surface.
 */
export function AuthCard({
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div className="w-full max-w-sm">
      <h1 className="animate-rise font-display text-title">{title}</h1>
      <p className="mt-3 text-base text-muted-foreground">{description}</p>
      <div className="mt-8">{children}</div>
      {footer && (
        <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">
          {footer.text}{" "}
          <Link
            href={footer.href}
            className="font-medium text-foreground underline underline-offset-4 transition-colors duration-300 ease-out-quint outline-none hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            {footer.linkLabel}
          </Link>
        </p>
      )}
    </div>
  )
}
