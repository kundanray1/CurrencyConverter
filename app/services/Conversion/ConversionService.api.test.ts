import { ConversionService } from "@/services/Conversion/ConversionService.api"
import api from "@/services/api/api"

jest.mock("@/config", () => ({
  __esModule: true,
  default: {
    openExchangeRatesAppId: "test-app-id",
  },
}))

jest.mock("@/services/api/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}))

const mockedApi = api as jest.Mocked<typeof api>

describe("ConversionService", () => {
  const service = new ConversionService()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("normalizes latest conversion rates against the base currency", async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: {
        timestamp: 1700000000,
        rates: {
          AUD: 1.25,
          USD: 1.9,
          CAD: 2.5,
        },
      },
    })

    const response = await service.convert({
      baseCurrency: "AUD",
      targetCurrencies: ["USD", "CAD"],
    })

    expect(mockedApi.get).toHaveBeenCalledWith("/latest.json", {
      params: {
        app_id: "test-app-id",
        symbols: "AUD,USD,CAD",
      },
    })
    expect(response.rates.USD).toBeCloseTo(1.52)
    expect(response.rates.CAD).toBeCloseTo(2)
  })

  it("builds a historical series across the provided date range", async () => {
    mockedApi.get
      .mockResolvedValueOnce({
        data: {
          base: "AUD",
          rates: { AUD: 1, USD: 0.75 },
        },
      })
      .mockResolvedValueOnce({
        data: {
          base: "USD",
          rates: { USD: 1, AUD: 1.6 },
        },
      })
      .mockResolvedValueOnce({
        data: {
          base: "AUD",
          rates: { AUD: 1, USD: 0.8 },
        },
      })

    const series = await service.historicalSeries({
      baseCurrency: "AUD",
      targetCurrency: "USD",
      startDate: "2024-01-01",
      endDate: "2024-01-03",
    })

    expect(mockedApi.get).toHaveBeenCalledTimes(3)
    expect(mockedApi.get).toHaveBeenNthCalledWith(1, "/historical/2024-01-01.json", {
      params: { app_id: "test-app-id", symbols: "AUD,USD" },
    })
    expect(series.points).toEqual([
      { date: "2024-01-01", rate: 0.75 },
      { date: "2024-01-02", rate: 0.625 },
      { date: "2024-01-03", rate: 0.8 },
    ])
  })
})
