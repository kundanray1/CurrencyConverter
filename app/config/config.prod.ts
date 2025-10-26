/**
 * These are configuration settings for the production environment.
 *
 * Do not include API secrets in this file or anywhere in your JS.
 *
 * https://reactnative.dev/docs/security#storing-sensitive-info
 */
const openExchangeRatesAppId = process.env.EXPO_PUBLIC_OPEN_EXCHANGE_RATES_APP_ID as
  | string
  | undefined
const openExchangeRatesBaseUrl = process.env.EXPO_PUBLIC_OPEN_EXCHANGE_RATES_BASE_URL as
  | string
  | undefined

export default {
  API_URL: (process.env.EXPO_PUBLIC_API_BASE_URL as string) ?? "",
  ...(openExchangeRatesAppId ? { openExchangeRatesAppId } : {}),
  ...(openExchangeRatesBaseUrl ? { openExchangeRatesBaseUrl } : {}),
}
