"use client"

import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { brokerageContent } from "../content"
import {
  categoriesIn,
  DEFAULT_SORT,
  filterHoldings,
  type HoldingRow,
  type HoldingsFilter,
  type HoldingsSort,
  sortHoldings,
} from "../holdings"

import { holdingColumns, HoldingTableRow } from "./holding-row"
import { HoldingsControls } from "./holdings-controls"

const copy = brokerageContent.portfolio.table

/** Rows shown before "Show all". */
export const HOLDINGS_PAGE_SIZE = 10
/** Below this, a search box is more clutter than help. */
const SEARCH_FROM = 6
const COLUMN_COUNT = 5

/**
 * Every holding, sortable by asset or value, filtered by type or search,
 * ten at a time. Sorting, filtering and paging happen here in the browser
 * on rows the server already rendered from the live portfolio.
 */
export function HoldingsTable({ rows }: { rows: readonly HoldingRow[] }) {
  const [category, setCategory] = useState<HoldingsFilter["category"]>("all")
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<HoldingsSort>(DEFAULT_SORT)
  const [expanded, setExpanded] = useState(false)

  const categories = categoriesIn(rows)
  const searchable = rows.length >= SEARCH_FROM
  const matching = sortHoldings(filterHoldings(rows, { category, query }), sort)
  const visible = expanded ? matching : matching.slice(0, HOLDINGS_PAGE_SIZE)

  const sortBy = (key: HoldingsSort["key"]) =>
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: key === "value" ? "desc" : "asc" },
    )
  const clear = () => {
    setCategory("all")
    setQuery("")
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      {(categories.length > 1 || searchable) && (
        <HoldingsControls
          categories={categories}
          category={category}
          onCategoryChange={setCategory}
          query={query}
          onQueryChange={setQuery}
          searchable={searchable}
        />
      )}
      <Table>
        <TableCaption className="sr-only">{copy.caption}</TableCaption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <SortHeader
              column="asset"
              sort={sort}
              onSort={sortBy}
              className="pl-(--card-spacing)"
            />
            <Head className={holdingColumns.type}>{copy.columns.type}</Head>
            <Head className={cn("text-right", holdingColumns.quantity)}>
              {copy.columns.quantity}
            </Head>
            <SortHeader
              column="value"
              sort={sort}
              onSort={sortBy}
              className="text-right max-sm:pr-(--card-spacing)"
            />
            <Head
              className={cn(
                "pr-(--card-spacing) text-right",
                holdingColumns.weight,
              )}
            >
              {copy.columns.weight}
            </Head>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((row) => (
            <HoldingTableRow key={row.id} row={row} />
          ))}
          {matching.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={COLUMN_COUNT}
                className="px-(--card-spacing) py-10 text-center whitespace-normal"
              >
                <p className="text-sm text-muted-foreground">
                  {copy.noMatches}
                </p>
                <Button variant="link" size="sm" onClick={clear}>
                  {copy.clear}
                </Button>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {matching.length > HOLDINGS_PAGE_SIZE && (
        <div className="px-(--card-spacing)">
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? copy.showFewer : copy.showAll(matching.length)}
          </Button>
        </div>
      )}
    </div>
  )
}

function Head({ className, ...props }: React.ComponentProps<typeof TableHead>) {
  return (
    <TableHead
      className={cn("h-9 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

const SORT_ICON = { asc: ArrowUpIcon, desc: ArrowDownIcon } as const

/** A column header that sorts; it says which way for screen readers too. */
function SortHeader({
  column,
  sort,
  onSort,
  className,
}: {
  column: HoldingsSort["key"]
  sort: HoldingsSort
  onSort: (column: HoldingsSort["key"]) => void
  className?: string
}) {
  const active = sort.key === column
  const Icon = active ? SORT_ICON[sort.direction] : ArrowUpDownIcon
  const label = copy.columns[column]

  return (
    <Head
      aria-sort={
        active
          ? sort.direction === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={className}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "-mx-1 inline-flex items-center gap-1 rounded-sm px-1 py-0.5 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          active && "text-foreground",
        )}
      >
        {label}
        <Icon aria-hidden className="size-3.5" />
      </button>
    </Head>
  )
}
