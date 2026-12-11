import type { z } from "zod"

/**
 * A route handler's JSON body, size-capped and validated. Null when it's too
 * big, not JSON or doesn't match: the caller answers 400 without echoing it.
 */
export async function readJsonBody<T extends z.ZodType>(
  request: Request,
  schema: T,
  maxBytes: number,
): Promise<z.infer<T> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) return null
  const text = await request.text()
  if (new TextEncoder().encode(text).byteLength > maxBytes) return null

  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    // Not JSON: same answer as any invalid body.
    return null
  }
  const parsed = schema.safeParse(json)
  return parsed.success ? parsed.data : null
}
