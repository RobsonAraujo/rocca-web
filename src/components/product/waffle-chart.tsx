import { cn } from "@/lib/utils"

import { GHOST_SHARES } from "./segmented-bar"

/** How many squares a waffle has, so each one is 1% of the whole. */
export const WAFFLE_SQUARES = 100

export type WafflePart = {
  key: string
  /** Part of the whole, from 0 to 1. Parts are scaled to fill every square. */
  share: number
  /** Fill for this part's squares, e.g. "bg-brand-800". */
  className: string
}

/**
 * How many of `total` squares each share gets, by largest remainder, so
 * they always add up to `total`. Every positive share gets at least one
 * square, taken from the largest part, so a sliver never disappears.
 */
export function squaresFor(
  shares: readonly number[],
  total = WAFFLE_SQUARES,
): number[] {
  const positive = shares.map((share) => Math.max(0, share))
  const sum = positive.reduce((all, share) => all + share, 0)
  if (sum <= 0) return positive.map(() => 0)

  const exact = positive.map((share) => (share / sum) * total)
  const counts = exact.map((value) => Math.floor(value))
  let left = total - counts.reduce((all, count) => all + count, 0)
  const byRemainder = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest || a.index - b.index)
  for (const { index } of byRemainder) {
    if (left === 0) break
    counts[index] = (counts[index] ?? 0) + 1
    left -= 1
  }

  positive.forEach((share, index) => {
    if (share <= 0 || counts[index] !== 0) return
    const donor = counts.indexOf(Math.max(...counts))
    if ((counts[donor] ?? 0) > 1) {
      counts[donor] = (counts[donor] ?? 0) - 1
      counts[index] = 1
    }
  })
  return counts
}

/**
 * A grid of 100 squares, each 1% of a whole: 20 columns by 5 rows, filled
 * column by column so each part reads as a block, left to right, like a
 * stacked bar you can count.
 *
 * With `label` it's an image with that description, so screen readers get
 * the whole split in one sentence, and it uncovers from the left on mount.
 * Without it, it's decoration (skeletons, empty states), still, and hidden
 * from assistive tech.
 */
export function WaffleChart({
  parts,
  label,
  className,
}: {
  parts: readonly WafflePart[]
  label?: string
  className?: string
}) {
  const counts = squaresFor(parts.map((part) => part.share))
  const squares = parts.flatMap((part, index) =>
    Array.from({ length: counts[index] ?? 0 }, (_, n) => ({
      key: `${part.key}-${n}`,
      className: part.className,
    })),
  )

  return (
    <div
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      className={cn(
        "grid grid-flow-col grid-cols-20 grid-rows-5 gap-0.5 sm:gap-1",
        label && "animate-reveal-x",
        className,
      )}
    >
      {squares.map((square) => (
        <span
          key={square.key}
          className={cn("aspect-square rounded-[2px]", square.className)}
        />
      ))}
    </div>
  )
}

const GHOST_FILLS = [
  "bg-foreground/12",
  "bg-foreground/8",
  "bg-foreground/5",
  "hatch text-foreground/50",
] as const

/**
 * Empty squares in the shape of a portfolio, the last part hatched like
 * cash, for empty and loading states: what will fill in once there's data.
 * Decoration, hidden from AT.
 */
export function GhostWaffle({ className }: { className?: string }) {
  return (
    <WaffleChart
      className={className}
      parts={GHOST_SHARES.map((share, index) => ({
        key: String(index),
        share,
        className: GHOST_FILLS[index] ?? "",
      }))}
    />
  )
}
