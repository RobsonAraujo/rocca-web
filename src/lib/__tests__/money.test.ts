import { describe, expect, it } from "vitest"

import {
  addDecimals,
  decimalFromNumber,
  decimalToCents,
  decimalToString,
  formatMoney,
  formatMoneyParts,
  formatMoneyRounded,
  formatQuantity,
  formatUnitPrice,
  formatUsd,
  multiplyDecimals,
  parseDecimal,
} from "../money"

const cents = (value: string) => decimalToCents(parseDecimal(value))

describe("parseDecimal", () => {
  it("parses plain, signed and exponent forms exactly", () => {
    expect(parseDecimal("12.50")).toEqual({
      coefficient: BigInt(1250),
      scale: 2,
    })
    expect(parseDecimal("-3")).toEqual({ coefficient: BigInt(-3), scale: 0 })
    expect(parseDecimal("+0.00001234")).toEqual({
      coefficient: BigInt(1234),
      scale: 8,
    })
    expect(parseDecimal("1e-7")).toEqual({ coefficient: BigInt(1), scale: 7 })
    expect(parseDecimal("1.5E+3")).toEqual({
      coefficient: BigInt(1500),
      scale: 0,
    })
  })

  it("rejects anything that isn't a plain decimal", () => {
    for (const value of ["", "abc", "1.2.3", "NaN", "1,000", ".5", "5."]) {
      expect(() => parseDecimal(value)).toThrow("Not a decimal number")
    }
  })

  it("rejects values too large or too precise to be real amounts", () => {
    expect(() => parseDecimal("1e999999")).toThrow("out of range")
    expect(() => parseDecimal(`0.${"0".repeat(45)}1`)).toThrow("out of range")
  })
})

describe("decimalFromNumber", () => {
  it("keeps the decimal the vendor sent, not the float's binary noise", () => {
    expect(decimalToCents(decimalFromNumber(84213.55))).toBe(8421355)
    expect(decimalToString(decimalFromNumber(0.1 + 0.2))).toBe(
      "0.30000000000000004",
    )
    expect(decimalToCents(decimalFromNumber(1e-7))).toBe(0)
  })

  it("rejects NaN and infinities", () => {
    expect(() => decimalFromNumber(Number.NaN)).toThrow("Not a finite number")
    expect(() => decimalFromNumber(Infinity)).toThrow("Not a finite number")
  })
})

describe("decimalToCents", () => {
  it("rounds half away from zero", () => {
    expect(cents("10.004")).toBe(1000)
    expect(cents("10.005")).toBe(1001)
    expect(cents("-10.005")).toBe(-1001)
    expect(cents("-0.004")).toBe(0)
    expect(cents("7")).toBe(700)
  })

  it("values a fractional position exactly", () => {
    const value = multiplyDecimals(parseDecimal("3.5"), parseDecimal("182.31"))
    expect(decimalToString(value)).toBe("638.085")
    expect(decimalToCents(value)).toBe(63809)
  })

  it("values short positions as negative", () => {
    const value = multiplyDecimals(parseDecimal("-2"), parseDecimal("10.005"))
    expect(decimalToCents(value)).toBe(-2001)
  })

  it("refuses amounts beyond a safe integer", () => {
    expect(() => cents("1e20")).toThrow("Amount out of range")
  })
})

describe("addDecimals", () => {
  it("adds fractional quantities exactly, whatever their scales", () => {
    const sum = addDecimals(parseDecimal("0.1"), parseDecimal("0.2"))
    expect(decimalToString(sum)).toBe("0.3")
    expect(
      decimalToString(
        addDecimals(parseDecimal("3.5"), parseDecimal("0.00012345")),
      ),
    ).toBe("3.50012345")
  })

  it("handles whole numbers and negatives", () => {
    expect(
      decimalToString(addDecimals(parseDecimal("10"), parseDecimal("-2.5"))),
    ).toBe("7.5")
  })
})

describe("decimalToString", () => {
  it("writes plain text without trailing zeros", () => {
    expect(decimalToString(parseDecimal("100.10"))).toBe("100.1")
    expect(decimalToString(parseDecimal("0.00001234"))).toBe("0.00001234")
    expect(decimalToString(parseDecimal("-3.000"))).toBe("-3")
    expect(decimalToString(parseDecimal("0.0"))).toBe("0")
  })
})

describe("formatUsd", () => {
  it("formats cents as dollars", () => {
    expect(formatUsd(123456)).toBe("$1,234.56")
    expect(formatUsd(-5)).toBe("-$0.05")
    expect(formatUsd(0)).toBe("$0.00")
    expect(formatUsd(Number.MAX_SAFE_INTEGER)).toBe("$90,071,992,547,409.91")
  })

  it("refuses fractional cents", () => {
    expect(() => formatUsd(12.5)).toThrow("safe integer")
  })
})

describe("formatMoney", () => {
  it("formats cents in their currency", () => {
    expect(formatMoney(123456, "USD")).toBe("$1,234.56")
    expect(formatMoney(1200, "CAD")).toBe("CA$12.00")
  })
})

describe("formatMoneyParts", () => {
  it("splits where the cents start, and the parts spell formatMoney", () => {
    expect(formatMoneyParts(4821307, "USD")).toEqual({
      whole: "$48,213",
      fraction: ".07",
    })
    for (const [value, currency] of [
      [123456, "USD"],
      [-98765, "USD"],
      [1200, "CAD"],
      [0, "USD"],
    ] as const) {
      const { whole, fraction } = formatMoneyParts(value, currency)
      expect(whole + fraction).toBe(formatMoney(value, currency))
    }
  })

  it("keeps the sign with the whole part", () => {
    expect(formatMoneyParts(-150, "USD")).toEqual({
      whole: "-$1",
      fraction: ".50",
    })
  })
})

describe("formatMoneyRounded", () => {
  it("rounds to whole units, halves away from zero", () => {
    expect(formatMoneyRounded(2218040, "USD")).toBe("$22,180")
    expect(formatMoneyRounded(2218050, "USD")).toBe("$22,181")
    expect(formatMoneyRounded(-150, "USD")).toBe("-$2")
  })
})

describe("formatQuantity", () => {
  it("keeps fractional shares exact up to 8 decimals", () => {
    expect(formatQuantity("3.5")).toBe("3.5")
    expect(formatQuantity("1250")).toBe("1,250")
    expect(formatQuantity("0.00012345")).toBe("0.00012345")
    expect(formatQuantity("0.123456789")).toBe("0.12345679")
  })

  it("refuses text that isn't a decimal", () => {
    expect(() => formatQuantity("1e999999")).toThrow("out of range")
  })
})

describe("formatUnitPrice", () => {
  it("shows at least cents, and sub-cent digits when there are some", () => {
    expect(formatUnitPrice("182.31", "USD")).toBe("$182.31")
    expect(formatUnitPrice("4", "USD")).toBe("$4.00")
    expect(formatUnitPrice("0.000123", "USD")).toBe("$0.000123")
  })
})
