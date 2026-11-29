import { siteConfig } from "@/config/site"

export const dashboardContent = {
  metadataTitle: "Dashboard",
  greeting: (name: string | null) => (name ? `Welcome, ${name}` : "Welcome"),
  description: `This is your ${siteConfig.name} home. It fills in as you connect accounts.`,
  error: {
    title: "We couldn't load your dashboard",
    description: "Something went wrong on our side. Please try again.",
    retry: "Try again",
  },
} as const
