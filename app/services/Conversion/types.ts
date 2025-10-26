export interface ConvertRequest {
  baseCurrency: string
  targetCurrencies: string[]
  /**
   * Optional ISO date string (yyyy-MM-dd) for historical conversions.
   * Omit to use the latest available rates.
   */
  date?: string
}

export interface ConvertResponse {
  baseCurrency: string
  /**
   * Unix timestamp (seconds) for the rate snapshot.
   */
  timestamp: number
  /**
   * Normalized exchange rates keyed by target currency code.
   * Each value represents how much of the target currency equals 1 unit of `baseCurrency`.
   */
  rates: Record<string, number>
}
