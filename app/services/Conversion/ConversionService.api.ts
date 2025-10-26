import { format } from "date-fns"

import Config from "@/config"
import api from "@/services/api/api"

import type { ConvertRequest, ConvertResponse } from "./types"

const LATEST_ENDPOINT = "/latest.json"
const HISTORICAL_ENDPOINT = "/historical"

export class ConversionService {
  async convert(request: ConvertRequest): Promise<ConvertResponse> {
    if (!Config.openExchangeRatesAppId) {
      throw new Error(
        "Missing Open Exchange Rates app id. Set EXPO_PUBLIC_OPEN_EXCHANGE_RATES_APP_ID in your environment.",
      )
    }

    const { baseCurrency, targetCurrencies, date } = request
    const uniqueSymbols = Array.from(new Set([baseCurrency, ...targetCurrencies]))

    const formattedDate = date ? format(new Date(date), "yyyy-MM-dd") : null
    const endpoint = formattedDate
      ? `${HISTORICAL_ENDPOINT}/${formattedDate}.json`
      : LATEST_ENDPOINT

    const response = await api.get(endpoint, {
      params: {
        app_id: Config.openExchangeRatesAppId,
        symbols: uniqueSymbols.join(","),
      },
    })

    const { rates, timestamp } = response.data as {
      timestamp: number
      rates: Record<string, number>
    }

    if (!rates?.[baseCurrency]) {
      throw new Error(`Unable to compute rates. Base currency "${baseCurrency}" is missing.`)
    }

    const baseRate = rates[baseCurrency]
    const normalizedRates: Record<string, number> = {}

    targetCurrencies.forEach((code) => {
      if (code === baseCurrency) return
      const targetRate = rates[code]
      if (typeof targetRate === "number") {
        normalizedRates[code] = targetRate / baseRate
      }
    })

    return {
      baseCurrency,
      timestamp,
      rates: normalizedRates,
    }
  }
}

export const conversionService = new ConversionService()
