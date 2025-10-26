import React from "react"
import { render } from "@testing-library/react-native"

import { SafeAreaProvider } from "react-native-safe-area-context"

import { ThemeProvider } from "@/theme/context"
import { ConversionDetailScreen } from "@/screens/ConversionDetailScreen"

jest.mock("@/config", () => ({
  __esModule: true,
  default: {
    openExchangeRatesAppId: "test-app-id",
  },
}))

jest.mock("@/services/Conversion/ConversionService.api", () => ({
  conversionService: {
    historicalSeries: jest.fn(),
  },
}))

const mockUseQuery = jest.fn()

const mockTheme = {
  colors: {
    background: "#ffffff",
    text: "#111111",
    textDim: "#666666",
    palette: {
      neutral100: "#ffffff",
      neutral200: "#f5f5f5",
      neutral300: "#e5e5e5",
      neutral500: "#a3a3a3",
      neutral900: "#111111",
      secondary500: "#2563eb",
      secondary100: "#dbeafe",
      primary500: "#facc15",
      accent100: "#ede9fe",
      accent200: "#ddd6fe",
      angry500: "#ef4444",
    },
  },
  spacing: {
    xxxs: 2,
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
  },
  typography: {
    primary: {
      normal: "System",
      medium: "System",
      semiBold: "System",
      bold: "System",
    },
  },
  timing: { quick: 150, default: 300, slow: 600 },
  isDark: false,
}

const themed = (style: any) => {
  const normalize = (input: any) => {
    if (typeof input === "function") return input(mockTheme)
    if (Array.isArray(input)) {
      return Object.assign({}, ...input.map(normalize))
    }
    return input
  }
  return normalize(style)
}

jest.mock("@/theme/context", () => {
  return {
    useAppTheme: () => ({
      theme: mockTheme,
      themed,
      themeContext: "light",
      navigationTheme: {},
      setThemeContextOverride: jest.fn(),
    }),
    ThemeProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  }
})

jest.mock("@tanstack/react-query", () => {
  const actual = jest.requireActual("@tanstack/react-query")
  return {
    ...actual,
    useQuery: (...args: unknown[]) => mockUseQuery(...args),
  }
})

jest.mock("@react-navigation/native", () => {
  const actual = jest.requireActual("@react-navigation/native")
  return {
    ...actual,
    useScrollToTop: jest.fn(),
  }
})

jest.mock("@/components/Icon", () => {
  const React = require("react")
  const { Text } = require("react-native")
  return {
    Icon: ({ icon }: { icon: string }) => <Text>{icon}</Text>,
  }
})

jest.mock("@/components/ConversionChart", () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const React = require("react")
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Text } = require("react-native")

  return {
    ConversionChart: ({ points, errorMessage }: { points: Array<{ date: string; rate: number }>; errorMessage?: string }) => (
      <Text testID="chart-props">
        chart {points.length} {errorMessage ?? "ok"}
      </Text>
    ),
  }
})

describe("ConversionDetailScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("renders snapshot summary and passes historical data to chart", () => {
    mockUseQuery.mockReturnValue({
      data: {
        points: [
          { date: "2024-01-01", rate: 0.75 },
          { date: "2024-01-02", rate: 0.77 },
        ],
      },
      isPending: false,
      isFetching: false,
      isError: false,
      refetch: jest.fn(),
    })

    const navigation = { goBack: jest.fn() } as any
    const route = {
      key: "detail",
      name: "ConversionDetails" as const,
      params: {
        baseCurrency: "AUD",
        targetCurrency: "USD",
        targetName: "US Dollar",
        targetFlag: "🇺🇸",
        amount: 100,
        convertedAmount: 150,
        rate: 1.5,
        snapshotDate: "2024-01-14",
      },
    }

    const screen = render(
      <SafeAreaProvider>
        <ThemeProvider initialContext="light">
          <ConversionDetailScreen navigation={navigation} route={route} />
        </ThemeProvider>
      </SafeAreaProvider>,
    )

    const chartChildren = screen.getByTestId("chart-props").props.children
    const chartText = Array.isArray(chartChildren) ? chartChildren.join("") : String(chartChildren)
    expect(chartText).toContain("chart 2")

    mockUseQuery.mockReset()
  })
})
