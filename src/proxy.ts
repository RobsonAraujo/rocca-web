import type { NextRequest } from "next/server"

import { updateSession } from "@/lib/supabase/proxy"

/**
 * Session refresh and optimistic auth redirects. Not an authorization layer:
 * every page, Server Action and Route Handler checks the session itself.
 */
export async function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  // Skip static files; everything else reaches updateSession, which returns
  // right away for public pages.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
