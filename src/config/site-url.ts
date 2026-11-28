/**
 * Build-time check for NEXT_PUBLIC_SITE_URL, run from next.config.ts. Without
 * it, a production build silently fell back to http://localhost:3000, and
 * Google sign-in, email links and SEO tags all pointed there.
 *
 * Only Vercel's production builds are strict; local and preview builds may
 * rely on the localhost fallback in site.ts.
 */
export function assertProductionSiteUrl(
  env: Record<string, string | undefined>,
) {
  if (env.VERCEL_ENV !== "production") return

  const value = env.NEXT_PUBLIC_SITE_URL
  const hint =
    "Set NEXT_PUBLIC_SITE_URL to the canonical origin (e.g. https://www.roccainvest.com) in Vercel's Production environment, then redeploy."

  if (!value) {
    throw new Error(`NEXT_PUBLIC_SITE_URL is missing. ${hint}`)
  }
  if (!URL.canParse(value)) {
    throw new Error(`NEXT_PUBLIC_SITE_URL ("${value}") isn't a URL. ${hint}`)
  }
  const url = new URL(value)
  if (url.protocol !== "https:" || value !== url.origin) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL ("${value}") must be an https origin with no path or trailing slash. ${hint}`,
    )
  }
}
