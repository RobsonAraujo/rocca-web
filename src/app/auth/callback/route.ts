import { type NextRequest, NextResponse } from "next/server"

import { handleOAuthCallback } from "@/features/auth/server"

/** Google sends the visitor back here with a one-time code. */
export async function GET(request: NextRequest) {
  const destination = await handleOAuthCallback(request.nextUrl.searchParams)
  return NextResponse.redirect(new URL(destination, request.url))
}
