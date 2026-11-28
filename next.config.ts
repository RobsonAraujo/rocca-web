import type { NextConfig } from "next"

import { assertProductionSiteUrl } from "./src/config/site-url"

// Fail the production build instead of shipping links to localhost.
assertProductionSiteUrl(process.env)

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
