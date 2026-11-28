import { siteConfig } from "@/config/site"

export const welcomeEmailContent = {
  subject: `Welcome to ${siteConfig.name}`,
  preheader: "You're on the list. Here's what we're building.",
  title: `Welcome to ${siteConfig.name}`,
  paragraphs: [
    "Thank you for joining the waitlist. You're one of the first people following along, and that means a lot to us.",
    `We're building ${siteConfig.name}: one view of your brokerage, retirement and crypto accounts, with every move explained in plain English, and you in control of every decision.`,
    "It isn't ready yet. We'll email you as soon as your invite is ready.",
  ],
  action: "See what we're building",
  founderMessage: `We started ${siteConfig.name} because investing shouldn't feel like a black box. Thank you for believing in it this early.`,
  footer: `You're receiving this email because you joined the ${siteConfig.name} waitlist.`,
  unsubscribe: "Unsubscribe",
} as const
