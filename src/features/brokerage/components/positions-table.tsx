import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatMoney, formatQuantity, formatUnitPrice } from "@/lib/money"

import { brokerageContent } from "../content"
import { sortByValue } from "../portfolio-summary"
import type { BrokeragePosition } from "../types"

const copy = brokerageContent.portfolio.table

/** An account's positions, largest first. Values are exact (see lib/money). */
export function PositionsTable({
  positions,
  accountName,
  fallbackCurrency,
}: {
  positions: readonly BrokeragePosition[]
  accountName: string
  /** For positions that don't say their currency: the account's. */
  fallbackCurrency: string | null
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        {copy.caption(accountName)}
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{copy.holding}</TableHead>
          <TableHead className="text-right">{copy.quantity}</TableHead>
          <TableHead className="text-right">{copy.price}</TableHead>
          <TableHead className="text-right">{copy.value}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortByValue(positions).map((position, index) => {
          const currency = position.currency ?? fallbackCurrency
          return (
            <TableRow key={`${position.symbol}-${index}`}>
              <TableCell className="max-w-64">
                <div className="font-medium">
                  {position.symbol || copy.unknown}
                </div>
                {position.description && (
                  <div className="truncate text-xs text-muted-foreground">
                    {position.description}
                  </div>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {position.quantity
                  ? formatQuantity(position.quantity)
                  : copy.unknown}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {position.price && currency
                  ? formatUnitPrice(position.price, currency)
                  : copy.unknown}
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {position.marketValueCents !== null && currency
                  ? formatMoney(position.marketValueCents, currency)
                  : copy.unknown}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
