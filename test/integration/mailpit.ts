import { z } from "zod"

/**
 * Reads the emails the local Supabase sends ([local_smtp] in
 * supabase/config.toml, a Mailpit server). Local only, like the rest of
 * the integration setup.
 */

const MAILPIT_URL = "http://127.0.0.1:54424"

const searchSchema = z.object({
  messages: z.array(
    z.object({ ID: z.string(), Subject: z.string(), Created: z.string() }),
  ),
})
const messageSchema = z.object({ ID: z.string(), HTML: z.string() })

export type Email = z.infer<typeof messageSchema> & { Subject: string }

async function getJson(path: string) {
  const response = await fetch(`${MAILPIT_URL}${path}`)
  if (!response.ok) {
    throw new Error(`Mailpit ${path} answered ${response.status}`)
  }
  return response.json()
}

/** Waits for the newest email to `to` with `subject`, up to `timeoutMs`. */
export async function waitForEmail(
  to: string,
  subject: string,
  timeoutMs = 5000,
): Promise<Email> {
  const deadline = Date.now() + timeoutMs
  const query = encodeURIComponent(`to:"${to}" subject:"${subject}"`)

  while (Date.now() < deadline) {
    const { messages } = searchSchema.parse(
      await getJson(`/api/v1/search?query=${query}`),
    )
    const newest = messages[0]
    if (newest) {
      const message = messageSchema.parse(
        await getJson(`/api/v1/message/${newest.ID}`),
      )
      return { ...message, Subject: newest.Subject }
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`No "${subject}" email reached ${to} in ${timeoutMs}ms`)
}

/** The first link in an email's HTML whose URL contains `pathname`. */
export function findLink(html: string, pathname: string): URL {
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    // Templates are HTML: `&` in attributes comes through as `&amp;`.
    const url = new URL((href ?? "").replaceAll("&amp;", "&"))
    if (url.pathname === pathname) return url
  }
  throw new Error(`No link to ${pathname} in the email`)
}

/** Deletes every email sent to an address containing `fragment`. */
export async function deleteEmailsTo(fragment: string) {
  const query = encodeURIComponent(`to:"${fragment}"`)
  await fetch(`${MAILPIT_URL}/api/v1/search?query=${query}`, {
    method: "DELETE",
  })
}
