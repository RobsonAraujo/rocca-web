import { routes } from "@/config/routes"
import { siteConfig } from "@/config/site"

/*
 * Plain-language Privacy Policy and Terms of Use for early access. Written
 * without a lawyer: keep them truthful to what the product does today, and
 * update them before a feature that changes what we store (brokerage
 * connections, analytics, new providers) ships.
 */

export type LegalBlock = string | { list: readonly string[] }

export type LegalSection = {
  heading: string
  blocks: readonly LegalBlock[]
}

export type LegalDocumentContent = {
  title: string
  /** Meta description for the page. */
  description: string
  intro: string
  sections: readonly LegalSection[]
  related: { label: string; href: string }
}

export const LEGAL_LAST_UPDATED = "November 28, 2026"

const name = siteConfig.name

export const privacyPolicy: LegalDocumentContent = {
  title: "Privacy Policy",
  description: `What ${name} stores, what it doesn't, and who helps us run it.`,
  intro: `${name} is in early access. This page explains, in plain language, what we collect and why. We keep as little as we can.`,
  sections: [
    {
      heading: "What we store",
      blocks: [
        "Only what we need to run your account:",
        {
          list: [
            "Your account: your name, your email address and a securely hashed version of your password. If you sign in with Google, we receive your name and email from Google instead of a password.",
            `What you enter in ${name}, like your profile and preferences.`,
            "Your email address, if you join the waitlist.",
          ],
        },
        "We don't sell your personal data, and we don't use it for advertising.",
      ],
    },
    {
      heading: "Your brokerage accounts",
      blocks: [
        "Brokerage connections aren't available yet. When they are:",
        {
          list: [
            "You'll connect your accounts through a third-party provider that specializes in secure brokerage connections, and you'll approve access at your brokerage.",
            `${name} won't see or store your brokerage username or password.`,
            `We'll read your account information through that connection to show it to you, and we won't keep a copy of your brokerage data. Your brokerage stays the source of that data.`,
            `${name} will only act on your account within the permissions you grant, and never without your explicit confirmation. You can disconnect at any time.`,
          ],
        },
      ],
    },
    {
      heading: `Services that help us run ${name}`,
      blocks: [
        "We rely on trusted providers, who process data only to provide their service to us:",
        {
          list: [
            "Supabase: database and sign-in.",
            "Vercel: hosting.",
            "Cloudflare Turnstile: protects our sign-in forms from bots.",
            "Resend: sends our emails.",
            "Google: only if you choose to sign in with Google.",
          ],
        },
        `Market news in ${name} comes from third-party news providers and contains no personal data.`,
      ],
    },
    {
      heading: "Cookies",
      blocks: [
        `We only use cookies that ${name} needs to work: to keep you signed in and to keep sign-in secure. We don't use advertising or tracking cookies.`,
      ],
    },
    {
      heading: "How we use your data",
      blocks: [
        {
          list: [
            "To create and secure your account and keep you signed in.",
            "To send account emails, like confirming your email or resetting your password.",
            "To send product updates if you joined the waitlist. Every one of those emails has an unsubscribe link.",
          ],
        },
      ],
    },
    {
      heading: "Keeping and deleting your data",
      blocks: [
        "We keep your data while your account is active. You can ask us to delete your account and your data at any time, and we will, except for anything the law requires us to keep.",
      ],
    },
    {
      heading: "Security",
      blocks: [
        "We protect your data with measures like encryption in transit and strict access controls. No system is perfectly secure, so we can't guarantee absolute security.",
      ],
    },
    {
      heading: "Children",
      blocks: [`${name} is for adults. It isn't meant for anyone under 18.`],
    },
    {
      heading: "Changes to this policy",
      blocks: [
        `We'll update this page as ${name} grows, for example before brokerage connections launch. If a change is significant, we'll let you know by email.`,
      ],
    },
  ],
  related: { label: "Read our Terms of Use", href: routes.terms },
}

export const termsOfUse: LegalDocumentContent = {
  title: "Terms of Use",
  description: `The rules for using ${name} during early access.`,
  intro: `These terms apply when you use ${name}'s website or create an account. By doing either, you agree to them.`,
  sections: [
    {
      heading: "Early access",
      blocks: [
        `${name} is in early development. Features may change, be unavailable or be discontinued, and some aren't available yet. The demo and product previews use simulated data and are labeled as such.`,
      ],
    },
    {
      heading: "Not investment advice",
      blocks: [
        `${name} is not a registered investment adviser, broker-dealer or financial planner. Everything in ${name}, including AI-generated explanations, is for information and education only. It isn't personalized investment, financial, tax or legal advice.`,
        "You're responsible for your own investment decisions. Investing involves risk, including the possible loss of the money you invest.",
      ],
    },
    {
      heading: "Your account",
      blocks: [
        {
          list: [
            "You must be at least 18 years old.",
            "Give accurate information and keep your password safe.",
            "You're responsible for what happens in your account. Tell us right away if you suspect someone else has access to it.",
          ],
        },
      ],
    },
    {
      heading: "Acceptable use",
      blocks: [
        `Don't use ${name} to break the law, harm others, or access accounts or data that aren't yours. Don't attack, overload, scrape or reverse engineer the service.`,
      ],
    },
    {
      heading: "Brokerage connections and third parties",
      blocks: [
        `Brokerage connections aren't available yet. When they are, they'll work only with your authorization and within the permissions you grant, and ${name} won't place orders or move money without your explicit confirmation.`,
        "Third-party services, like brokerages and data providers, have their own terms. We aren't responsible for their availability or for the accuracy of their data, and market data may be delayed or incomplete.",
      ],
    },
    {
      heading: "Your content and ours",
      blocks: [
        `You own what you put into ${name}, and you let us use it only to run the service for you. ${name}'s software, design and brand belong to us.`,
      ],
    },
    {
      heading: "No warranties",
      blocks: [
        `${name} is provided "as is" and "as available", without warranties of any kind, to the extent the law allows.`,
      ],
    },
    {
      heading: "Limitation of liability",
      blocks: [
        `To the extent the law allows, ${name} isn't liable for indirect or consequential damages, or for investment decisions or losses, arising from your use of the service.`,
      ],
    },
    {
      heading: "Ending your use",
      blocks: [
        `You can stop using ${name} and ask us to delete your account at any time. We may suspend or close accounts that break these terms.`,
      ],
    },
    {
      heading: "Changes to these terms",
      blocks: [
        `We'll update these terms as ${name} grows. If a change is significant, we'll let you know by email. Continuing to use ${name} after a change means you accept the new terms.`,
      ],
    },
  ],
  related: { label: "Read our Privacy Policy", href: routes.privacy },
}

/** The legal pages, for the footers of the app and auth pages. */
export const legalLinks = [
  { label: privacyPolicy.title, href: routes.privacy },
  { label: termsOfUse.title, href: routes.terms },
] as const
