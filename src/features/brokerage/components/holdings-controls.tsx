"use client"

import { SearchIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import type { AllocationCategory } from "../allocation"
import { brokerageContent } from "../content"
import type { HoldingsFilter } from "../holdings"

const copy = brokerageContent.portfolio.table

type Category = HoldingsFilter["category"]

/**
 * Filters above the holdings table, in one row: a chip per type the user
 * actually holds (one always selected), and a search. On a phone the chips
 * scroll sideways on their own, so the page never does.
 */
export function HoldingsControls({
  categories,
  category,
  onCategoryChange,
  query,
  onQueryChange,
  searchable,
}: {
  categories: readonly AllocationCategory[]
  category: Category
  onCategoryChange: (category: Category) => void
  query: string
  onQueryChange: (query: string) => void
  searchable: boolean
}) {
  return (
    <div className="flex flex-col gap-3 px-(--card-spacing) sm:flex-row sm:items-center sm:justify-between">
      {categories.length > 1 && (
        // Phones swipe the chips; wider screens wrap them, never cut one off.
        <div className="-mx-1 [scrollbar-width:none] overflow-x-auto px-1 py-1 sm:min-w-0 sm:flex-1 sm:overflow-visible">
          <ToggleGroup
            aria-label={copy.filterLabel}
            value={[category]}
            onValueChange={(value) => {
              const [next] = value
              // Pressing the selected chip again keeps it: there's always one.
              if (next) onCategoryChange(next as Category)
            }}
            spacing={1}
            className="sm:flex-wrap"
          >
            {(["all", ...categories] as const).map((value) => (
              <ToggleGroupItem
                key={value}
                value={value}
                className="h-9 rounded-full px-3.5 text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background hover:aria-pressed:bg-foreground/90 hover:aria-pressed:text-background sm:h-8"
              >
                {value === "all" ? copy.all : copy.filters[value]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
      {searchable && (
        <InputGroup className="h-10 rounded-xl bg-card sm:ml-auto sm:h-9 sm:w-64 sm:rounded-lg">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={copy.searchLabel}
            placeholder={copy.searchPlaceholder}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </InputGroup>
      )}
    </div>
  )
}
