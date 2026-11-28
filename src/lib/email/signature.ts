import { founders } from "@/config/founders"
import { siteConfig } from "@/config/site"

import type { EmailOptions } from "./layout"

/** Every email is signed by the founders, with their photos. */
export function founderSignature(message?: string): EmailOptions["signature"] {
  return {
    message,
    names: founders.map(({ name }) => name).join(" & "),
    role: `Founders of ${siteConfig.name}`,
    founders: founders.map(({ name, emailPhoto }) => ({
      name,
      photoPath: emailPhoto,
    })),
  }
}
