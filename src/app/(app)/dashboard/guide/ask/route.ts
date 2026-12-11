import { handleGuideAsk } from "@/features/dashboard/server"

// A free AI tier can make the engine wait its turn for about 75 s.
export const maxDuration = 100

export function POST(request: Request) {
  return handleGuideAsk(request)
}
