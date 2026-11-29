import { ListIcon } from "lucide-react"

import { IconCardHeader } from "@/components/product/icon-card-header"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

import { brokerageContent } from "../content"
import type { Holdings } from "../holdings"

import { HoldingsTable } from "./holdings-table"

const copy = brokerageContent.portfolio

/**
 * "Holdings": everything in the accounts that make up the total, one row
 * per security. Says which accounts it leaves out, and why: when that's all
 * of them (say, only paper accounts), the reason takes the table's place
 * instead of a "no positions" that wouldn't be true.
 */
export function HoldingsCard({
  holdings,
  syncing,
}: {
  holdings: Holdings
  /** Positions may still be on their way from the brokerage. */
  syncing: boolean
}) {
  const positions = holdings.rows.filter((row) => row.kind !== null).length
  const notes = [
    holdings.excludedAccounts > 0 &&
      copy.table.excluded(holdings.excludedAccounts),
    holdings.missingAccounts > 0 &&
      copy.table.missing(holdings.missingAccounts),
  ].filter((note): note is string => Boolean(note))
  const empty = holdings.rows.length === 0

  return (
    <section aria-labelledby="holdings-title">
      <Card className="gap-4">
        <IconCardHeader
          icon={ListIcon}
          title={copy.table.title}
          titleId="holdings-title"
          description={
            holdings.accountCount > 0 &&
            copy.table.description(positions, holdings.accountCount)
          }
        />
        {empty ? (
          <CardContent>
            <div className="grid gap-1 rounded-lg bg-muted/50 px-4 py-6 text-center text-sm text-pretty text-muted-foreground">
              {syncing ? (
                <p>{copy.account.loadingPositions}</p>
              ) : notes.length > 0 ? (
                notes.map((note) => <p key={note}>{note}</p>)
              ) : (
                <p>{copy.table.empty}</p>
              )}
            </div>
          </CardContent>
        ) : (
          <HoldingsTable rows={holdings.rows} />
        )}
        {!empty && notes.length > 0 && (
          <CardFooter className="grid gap-1 bg-transparent py-3.5 text-xs leading-relaxed text-muted-foreground">
            {notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </CardFooter>
        )}
      </Card>
    </section>
  )
}
