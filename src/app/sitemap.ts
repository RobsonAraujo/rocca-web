import type { MetadataRoute } from "next"

import { routes } from "@/config/routes"
import { siteConfig } from "@/config/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, changeFrequency: "weekly", priority: 1 },
    {
      url: `${siteConfig.url}${routes.privacy}`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}${routes.terms}`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ]
}
