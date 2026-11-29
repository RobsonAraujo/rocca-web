import { BanknoteIcon } from "lucide-react"

import { IconTile } from "@/components/product/tone"
import { TableCell, TableRow } from "@/components/ui/table"
import { formatMoney, formatQuantity, formatUnitPrice } from "@/lib/money"
import { cn } from "@/lib/utils"

import { formatShare } from "../allocation"
import { brokerageContent } from "../content"
import type { HoldingRow as Holding } from "../holdings"
import { TOTAL_CURRENCY } from "../portfolio-summary"

import { ShareMeter } from "./share-meter"

const copy = brokerageContent.portfolio
const { unknown } = copy.holdings

/*
 * Which columns show where. Phones keep Asset and Value (with the weight
 * under it); tablets add the rest. Beside the rail (lg) the column is
 * narrower, so Type steps out until there's room again (xl).
 */
export const holdingColumns = {
  type: "hidden md:table-cell lg:hidden xl:table-cell",
  quantity: "hidden md:table-cell",
  weight: "hidden sm:table-cell",
} as const

/** One holding as a table row: the value leads, the detail sits underneath. */
export function HoldingTableRow({ row }: { row: Holding }) {
  const share = row.share === null ? unknown : formatShare(row.share)

  return (
    <TableRow className="hover:bg-muted/40">
      {/* w-full + max-w-0: the asset column takes the room left and truncates. */}
      <TableCell className="w-full max-w-0 py-3 pl-(--card-spacing)">
        <span className="flex min-w-0 items-center gap-3">
          <AssetTile row={row} />
          <span className="grid min-w-0 gap-0.5">
            <span className="truncate font-medium">{assetName(row)}</span>
            <span className="truncate text-xs text-muted-foreground">
              {assetDetail(row)}
            </span>
          </span>
        </span>
      </TableCell>
      <TableCell className={cn("text-muted-foreground", holdingColumns.type)}>
        {row.kind ? copy.holdings.kinds[row.kind] : copy.table.cashKind}
      </TableCell>
      <TableCell className={cn("text-right", holdingColumns.quantity)}>
        <span className="block tabular-nums">
          {row.quantity ? formatQuantity(row.quantity) : unknown}
        </span>
        {row.price && (
          <span className="block text-xs text-muted-foreground tabular-nums">
            {copy.holdings.at(formatUnitPrice(row.price, row.currency))}
          </span>
        )}
      </TableCell>
      <TableCell className="text-right max-sm:pr-(--card-spacing)">
        <span className="block font-medium tabular-nums">
          {row.valueCents === null
            ? unknown
            : formatMoney(row.valueCents, row.currency)}
        </span>
        <span className="block text-xs text-muted-foreground tabular-nums sm:hidden">
          {share}
        </span>
      </TableCell>
      <TableCell className={cn("pr-(--card-spacing)", holdingColumns.weight)}>
        <span className="flex items-center justify-end gap-2.5">
          <ShareMeter
            share={row.share}
            neutral={row.kind === null}
            className="w-14 lg:w-10 xl:w-16"
          />
          <span className="w-9 text-right text-xs text-muted-foreground tabular-nums">
            {share}
          </span>
        </span>
      </TableCell>
    </TableRow>
  )
}

function AssetTile({ row }: { row: Holding }) {
  if (row.kind === null) {
    return <IconTile icon={BanknoteIcon} tone="brand" />
  }
  return (
    <span
      aria-hidden
      className="grid size-9 shrink-0 place-items-center rounded-[0.625rem] bg-muted text-[0.625rem] font-semibold tracking-tight"
    >
      {row.symbol.slice(0, 4) || "?"}
    </span>
  )
}

function assetName(row: Holding): string {
  if (row.kind === null) {
    const cash = copy.account.cash
    return row.currency === TOTAL_CURRENCY ? cash : `${cash} (${row.currency})`
  }
  return row.symbol || row.description || unknown
}

/** "Apple Inc. · Individual": what it is, then where it's held. */
function assetDetail(row: Holding): string {
  const accounts =
    row.accounts.length > 2
      ? copy.table.accountsCount(row.accounts.length)
      : row.accounts.join(", ")
  const description = row.symbol ? row.description : null
  return [description, accounts].filter(Boolean).join(" · ")
}
