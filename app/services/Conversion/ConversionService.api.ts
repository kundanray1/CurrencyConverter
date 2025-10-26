import { eachDayOfInterval, format, parseISO } from "date-fns"

import Config from "@/config"
import api from "@/services/api/api"

import type {
  ConvertRequest,
  ConvertResponse,
  HistoricalRatePoint,
  HistoricalSeriesRequest,
  HistoricalSeriesResponse,
} from "./types"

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

  async historicalSeries(request: HistoricalSeriesRequest): Promise<HistoricalSeriesResponse> {
    if (!Config.openExchangeRatesAppId) {
      throw new Error(
        "Missing Open Exchange Rates app id. Set EXPO_PUBLIC_OPEN_EXCHANGE_RATES_APP_ID in your environment.",
      )
    }

    const { baseCurrency, targetCurrency, startDate, endDate } = request
    const start = parseISO(startDate)
    const end = parseISO(endDate)
    const dates = eachDayOfInterval({ start, end }).map((date) => format(date, "yyyy-MM-dd"))

    const symbols = Array.from(new Set([baseCurrency, targetCurrency])).join(",")

    const responses = await Promise.all(
      dates.map(async (isoDate) => {
        const response = await api.get(`${HISTORICAL_ENDPOINT}/${isoDate}.json`, {
          params: {
            app_id: Config.openExchangeRatesAppId,
            symbols,
          },
        })

        return {
          date: isoDate,
          data: response.data as {
            base: string
            rates?: Record<string, number>
          },
        }
      }),
    )

    const points: HistoricalRatePoint[] = responses
      .map(({ date, data }) => {
        const dayRates = data.rates ?? {}
        const targetRate = dayRates[targetCurrency]

        if (typeof targetRate !== "number") {
          return null
        }

        if (data.base === baseCurrency) {
          return {
            date,
            rate: targetRate,
          }
        }

        const baseRate = dayRates[baseCurrency]
        if (typeof baseRate !== "number" || baseRate === 0) {
          return null
        }

        return {
          date,
          rate: targetRate / baseRate,
        }
      })
      .filter((point): point is HistoricalRatePoint => point !== null)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    return {
      baseCurrency,
      targetCurrency,
      startDate,
      endDate,
      points,
    }
  }
}

export const conversionService = new ConversionService()
