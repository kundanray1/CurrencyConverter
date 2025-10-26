export const FALLBACK_RATE_DISPLAY = "—"

const DEFAULT_LOCALE = "en-US"

export const parseCurrencyInput = (value: string): string => {
  const cleaned = value.replace(/[^0-9.]/g, "")
  if (cleaned.length === 0) return ""

  const [rawInteger, ...decimalParts] = cleaned.split(".")
  const normalizedInteger = rawInteger.replace(/^0+(?=\d)/, "")
  const safeInteger =
    normalizedInteger.length > 0 ? normalizedInteger : rawInteger.length > 0 ? "0" : ""

  const decimals = decimalParts.join("").replace(/\./g, "").slice(0, 6)

  if (decimals.length === 0) return safeInteger || "0"
  return `${safeInteger || "0"}.${decimals}`
}

export const formatCurrencyValue = (code: string, value?: number): string => {
  if (value === undefined || Number.isNaN(value)) return FALLBACK_RATE_DISPLAY
  try {
    return new Intl.NumberFormat(DEFAULT_LOCALE, {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    return value.toFixed(2)
  }
}

export const formatRate = (value?: number, fractionDigits = 4): string => {
  if (value === undefined || Number.isNaN(value)) return FALLBACK_RATE_DISPLAY
  return value.toFixed(fractionDigits)
}
