import { formatShare } from "../allocation"

/**
 * A holding as one ruled row: a tile, its name and a quiet detail line, the
 * value with its weight under it, and a hairline bar for that weight. The
 * value leads; the detail is there for whoever wants it. Shared by an
 * account's holdings and the largest holdings across accounts.
 */
export function HoldingRow({
  tile,
  title,
  detail,
  value,
  weight,
  weightSuffix,
}: {
  tile: React.ReactNode
  title: React.ReactNode
  detail?: string
  value: string
  /** Part of the whole the bar measures, from 0 to 1; null hides it. */
  weight: number | null
  /** Read after the percent by screen readers, e.g. " of this account". */
  weightSuffix: string
}) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3">
      <span aria-hidden>{tile}</span>
      <span className="grid min-w-0 gap-0.5">
        <span className="truncate font-medium">{title}</span>
        {detail && (
          <span className="truncate text-sm text-muted-foreground">
            {detail}
          </span>
        )}
      </span>
      <span className="grid justify-items-end gap-0.5">
        <span className="font-medium tabular-nums">{value}</span>
        {weight !== null && (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {formatShare(weight)}
            <span className="sr-only">{weightSuffix}</span>
          </span>
        )}
      </span>
      {weight !== null && (
        <span aria-hidden className="col-start-2 col-end-4 h-0.5 bg-muted">
          <span
            className="block h-full animate-grow-x bg-brand-800"
            style={{ width: `${weight * 100}%` }}
          />
        </span>
      )}
    </li>
  )
}

/** A ticker on a square tile, in mono. */
export function TickerTile({ symbol }: { symbol: string }) {
  return (
    <span className="grid size-11 place-items-center rounded-md bg-muted font-mono text-xs font-medium">
      {/* Five fit the tile in mono: whole mutual fund tickers (FXAIX). */}
      {symbol.slice(0, 5) || "?"}
    </span>
  )
}
