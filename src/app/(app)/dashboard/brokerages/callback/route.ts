import { type NextRequest, NextResponse } from "next/server"

import { handleBrokerageCallback } from "@/features/brokerage/server"

/** SnapTrade's Connection Portal sends the user back here when they're done. */
export async function GET(request: NextRequest) {
  const destination = await handleBrokerageCallback(
    request.nextUrl.searchParams,
  )
  return NextResponse.redirect(new URL(destination, request.url))
}
