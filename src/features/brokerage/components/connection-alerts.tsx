import { ArrowDownIcon, LinkIcon } from "lucide-react"
import Link from "next/link"

import { Notice } from "@/components/product/notice"
import { buttonVariants } from "@/components/ui/button"

import { brokerageContent } from "../content"
import type { Portfolio } from "../types"

import { ACCOUNTS_SECTION_ID } from "./accounts-card"

const copy = brokerageContent.alerts

/**
 * A broken connection, said at the top of the page: the total above the
 * fold may be stale because of it. The fix (Reconnect) stays with the
 * connection itself; this only points there. Connection status, not
 * portfolio analysis (docs/snaptrade-rules.md, rules 5 and 10).
 */
export function ConnectionAlerts({ portfolio }: { portfolio: Portfolio }) {
  const broken = portfolio.connections
    .filter((connection) => connection.disabled)
    .map((connection) => connection.brokerageName)
  if (broken.length === 0) return null

  return (
    <Notice
      tone="attention"
      icon={LinkIcon}
      title={copy.reconnect(broken)}
      action={
        <Link
          href={`#${ACCOUNTS_SECTION_ID}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {copy.review}
          <ArrowDownIcon aria-hidden />
        </Link>
      }
    >
      {copy.reconnectHint}
    </Notice>
  )
}
