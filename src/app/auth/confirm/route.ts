import { type NextRequest, NextResponse } from "next/server"

import { handleEmailLink } from "@/features/auth/server"

/** Links in our emails (confirm sign-up, reset password) land here. */
export async function GET(request: NextRequest) {
  const destination = await handleEmailLink(request.nextUrl.searchParams)
  return NextResponse.redirect(new URL(destination, request.url))
}
