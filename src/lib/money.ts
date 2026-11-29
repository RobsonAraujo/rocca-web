/*
 * Exact money and quantities. Money is integer cents. Quantities and unit
 * prices (fractional shares, sub-cent crypto prices) are decimals kept exact
 * as a bigint coefficient and a scale, never as floats. Vendor values are
 * converted here, at the edge, and formatted only for display.
 */

/** An integer number of cents. */
export type Cents = number

/** The exact value `coefficient / 10^scale`. */
export type Decimal = { readonly coefficient: bigint; readonly scale: number }

const DECIMAL_PATTERN = /^([+-]?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/

// The tsconfig target (ES2017) doesn't allow bigint literals (the `n` suffix).
const ZERO = BigInt(0)
const ONE = BigInt(1)
const TWO = BigInt(2)
const TEN = BigInt(10)
const HUNDRED = BigInt(100)

// Guards against inputs like "1e999999" that would build a huge bigint.
const MAX_SCALE = 40
const MAX_INTEGER_DIGITS = 40

/** Parses "12.5", "-3", "0.00001234" or "1e-7". Throws on anything else. */
export function parseDecimal(value: string): Decimal {
  const match = DECIMAL_PATTERN.exec(value.trim())
  if (!match) throw new Error("Not a decimal number")

  const [, sign = "", integerPart = "", fractionPart = "", exponent = "0"] =
    match
  let coefficient = BigInt(integerPart + fractionPart)
  let scale = fractionPart.length - Number(exponent)

  const integerDigits = integerPart.length + fractionPart.length - scale
  if (scale > MAX_SCALE || integerDigits > MAX_INTEGER_DIGITS) {
    throw new Error("Decimal number out of range")
  }
  if (scale < 0) {
    coefficient *= TEN ** BigInt(-scale)
    scale = 0
  }
  return { coefficient: sign === "-" ? -coefficient : coefficient, scale }
}

/**
 * For the few vendor fields that only come as JSON numbers. `String()` gives
 * the shortest text that round-trips, which is the decimal the vendor sent
 * (84213.55 stays 84213.55, not 84213.550000000003).
 */
export function decimalFromNumber(value: number): Decimal {
  if (!Number.isFinite(value)) throw new Error("Not a finite number")
  return parseDecimal(String(value))
}

export function multiplyDecimals(a: Decimal, b: Decimal): Decimal {
  return {
    coefficient: a.coefficient * b.coefficient,
    scale: a.scale + b.scale,
  }
}

/** Exact sum: the result keeps the larger scale, so "0.1" + "0.25" is "0.35". */
export function addDecimals(a: Decimal, b: Decimal): Decimal {
  const scale = Math.max(a.scale, b.scale)
  const align = (value: Decimal) =>
    value.coefficient * TEN ** BigInt(scale - value.scale)
  return { coefficient: align(a) + align(b), scale }
}

/** Rounds to the nearest cent, halves away from zero (like `Intl.NumberFormat`). */
export function decimalToCents(value: Decimal): Cents {
  const numerator = value.coefficient * HUNDRED
  const divisor = TEN ** BigInt(value.scale)
  let cents = numerator / divisor
  const remainder = numerator % divisor
  const absRemainder = remainder < ZERO ? -remainder : remainder
  if (TWO * absRemainder >= divisor) cents += numerator < ZERO ? -ONE : ONE

  if (
    cents > BigInt(Number.MAX_SAFE_INTEGER) ||
    cents < BigInt(Number.MIN_SAFE_INTEGER)
  ) {
    throw new Error("Amount out of range")
  }
  return Number(cents)
}

/** Plain decimal text without exponent or trailing zeros: "100.1", "-3". */
export function decimalToString(value: Decimal): string {
  const negative = value.coefficient < ZERO
  const digits = (negative ? -value.coefficient : value.coefficient)
    .toString()
    .padStart(value.scale + 1, "0")
  const integerPart = digits.slice(0, digits.length - value.scale)
  const fractionPart = digits
    .slice(digits.length - value.scale)
    .replace(/0+$/, "")

  return `${negative ? "-" : ""}${integerPart}${fractionPart ? `.${fractionPart}` : ""}`
}

/** A numeric string is formatted by `Intl` as the exact decimal it spells. */
function exact(value: string) {
  return value as Intl.StringNumericLiteral
}

function centsToString(cents: Cents) {
  if (!Number.isSafeInteger(cents)) {
    throw new Error("Cents must be a safe integer")
  }
  return decimalToString({ coefficient: BigInt(cents), scale: 2 })
}

/** "$1,234.56". */
export function formatUsd(cents: Cents): string {
  return formatMoney(cents, "USD")
}

/** "$1,234.56", "CA$12.00": an amount in the minor units of its currency. */
export function formatMoney(cents: Cents, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    exact(centsToString(cents)),
  )
}

/**
 * The same text as `formatMoney`, split where the cents start, so a large
 * figure can set them smaller: { whole: "$1,234", fraction: ".56" }.
 */
export function formatMoneyParts(
  cents: Cents,
  currency: string,
): { whole: string; fraction: string } {
  const parts = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).formatToParts(exact(centsToString(cents)))
  const decimalAt = parts.findIndex((part) => part.type === "decimal")
  const join = (from: number, to?: number) =>
    parts
      .slice(from, to)
      .map((part) => part.value)
      .join("")
  return decimalAt === -1
    ? { whole: join(0), fraction: "" }
    : { whole: join(0, decimalAt), fraction: join(decimalAt) }
}

/** "$1,235": to the nearest whole unit, for when cents don't matter. */
export function formatMoneyRounded(cents: Cents, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(exact(centsToString(cents)))
}

/** A quantity of shares or coins, exact up to 8 decimals: "3.5", "0.00012345". */
export function formatQuantity(value: string): string {
  parseDecimal(value)
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(
    exact(value),
  )
}

/** A price per share: at least cents, more when it has them ("$0.000123"). */
export function formatUnitPrice(value: string, currency: string): string {
  parseDecimal(value)
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  }).format(exact(value))
}
