import { FC, useMemo } from "react"
import { ActivityIndicator, ScrollView, View, type TextStyle, type ViewStyle } from "react-native"
import { Dimensions } from "react-native"
import { format, parseISO } from "date-fns"
import { LineChart, type lineDataItem } from "react-native-gifted-charts"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import { spacing } from "@/theme/spacing"
import type { ThemedStyle } from "@/theme/types"
import { formatRate } from "@/utils/currency"

export interface ConversionChartPoint {
  date: string
  rate: number
}

interface ConversionChartProps {
  points: ConversionChartPoint[]
  loading?: boolean
  errorMessage?: string
  height?: number
  accentColor?: string
}

const CHART_HEIGHT = 240

export const ConversionChart: FC<ConversionChartProps> = ({
  points,
  loading,
  errorMessage,
  height = CHART_HEIGHT,
  accentColor,
}) => {
  const { themed, theme } = useAppTheme()
  const dataPointTextShiftY = -theme.spacing.sm

  const chartData = useMemo<lineDataItem[]>(() => {
    return points.map((point) => ({
      value: Number(point.rate.toFixed(4)),
      label: format(parseISO(point.date), "dd/MM/yy"),
      dataPointText: formatRate(point.rate),
      textShiftY: dataPointTextShiftY,
    }))
  }, [points, dataPointTextShiftY])

  const latestRate = points.at(-1)?.rate
  const minRate = useMemo(
    () => (points.length > 0 ? Math.min(...points.map((point) => point.rate)) : undefined),
    [points],
  )
  const maxRate = useMemo(
    () => (points.length > 0 ? Math.max(...points.map((point) => point.rate)) : undefined),
    [points],
  )
  const spacingBetweenPoints = theme.spacing.xl * 3
  const screenWidth = useMemo(
    () => Dimensions.get("window").width - theme.spacing.lg * 2,
    [theme.spacing.lg],
  )
  const chartWidth = useMemo(() => {
    const baseWidth = points.length * spacingBetweenPoints + theme.spacing.lg * 2
    const minWidth = Math.max(theme.spacing.xxxl * 4, screenWidth)
    return Math.max(baseWidth, minWidth)
  }, [points.length, spacingBetweenPoints, theme.spacing.lg, theme.spacing.xxxl, screenWidth])

  const axisConfig = useMemo(() => {
    if (minRate === undefined || maxRate === undefined) return null

    const rawRange = maxRate - minRate
    const safeRange = rawRange === 0 ? Math.max(minRate * 0.01, 0.0005) : rawRange
    const padding = safeRange * 0.14
    const lowerBound = Math.max(minRate - padding, 0)
    const upperBound = maxRate + padding
    const noOfSections = 4
    const step = (upperBound - lowerBound) / noOfSections
    const labels = Array.from({ length: noOfSections + 1 }, (_, index) =>
      (lowerBound + step * index).toFixed(3),
    )

    return {
      yAxisOffset: lowerBound,
      maxValue: upperBound - lowerBound,
      labels,
      noOfSections,
    }
  }, [minRate, maxRate])

  if (loading) {
    return (
      <View style={themed($placeholderContainer)}>
        <ActivityIndicator size="large" color={theme.colors.palette.primary500} />
        <Text tx="currencies:chart.loading" size="xs" style={themed($placeholderLabel)} />
      </View>
    )
  }

  if (errorMessage) {
    return (
      <View style={themed($placeholderContainer)}>
        <Text text={errorMessage} size="sm" style={themed($errorLabel)} />
      </View>
    )
  }

  if (chartData.length === 0) {
    return (
      <View style={themed($placeholderContainer)}>
        <Text tx="currencies:chart.empty" size="sm" style={themed($placeholderLabel)} />
      </View>
    )
  }

  const primaryColor = accentColor ?? theme.colors.palette.primary500
  const latestLabelOptions =
    latestRate !== undefined ? { value: formatRate(latestRate) } : undefined
  const lowLabelOptions = minRate !== undefined ? { value: formatRate(minRate) } : undefined
  const highLabelOptions = maxRate !== undefined ? { value: formatRate(maxRate) } : undefined

  const baseAxisStyle = themed($axisLabel)
  const xAxisLabelTextStyle: TextStyle = {
    ...baseAxisStyle,
    width: spacingBetweenPoints * 3,
    alignSelf: "center",
    paddingTop: theme.spacing.xs,
    textAlign: "left",
    // borderWidth: 1,
    includeFontPadding: false,
    transform: [{ rotate: "0deg" }, { translateY: spacing.lg }],
  }

  return (
    <View style={themed($chartWrapper)}>
      <View style={themed($chartHeader)}>
        {latestLabelOptions && (
          <Text
            tx="currencies:chart.latestLabel"
            txOptions={latestLabelOptions}
            weight="semiBold"
            style={themed($headerValue)}
          />
        )}
        <View style={themed($rangeRow)}>
          {lowLabelOptions && (
            <Text
              tx="currencies:chart.lowLabel"
              txOptions={lowLabelOptions}
              size="xs"
              style={themed($rangeText)}
            />
          )}
          {highLabelOptions && (
            <Text
              tx="currencies:chart.highLabel"
              txOptions={highLabelOptions}
              size="xs"
              style={themed($rangeText)}
            />
          )}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={themed($chartScrollContent)}
      >
        <LineChart
          data={chartData}
          areaChart
          curved
          height={height}
          color={primaryColor}
          startFillColor={primaryColor}
          endFillColor={primaryColor}
          startOpacity={0.15}
          endOpacity={0.01}
          thickness={3}
          spacing={spacingBetweenPoints}
          initialSpacing={40}
          endSpacing={theme.spacing.lg}
          rulesColor={theme.colors.palette.neutral300}
          rulesThickness={0.5}
          xAxisLabelTextStyle={xAxisLabelTextStyle}
          yAxisTextStyle={themed($axisLabel)}
          yAxisLabelTexts={axisConfig?.labels}
          maxValue={axisConfig?.maxValue}
          noOfSections={axisConfig?.noOfSections}
          yAxisOffset={axisConfig?.yAxisOffset}
          labelsExtraHeight={theme.spacing.lg}
          xAxisLabelsHeight={48}
          showFractionalValues
          adjustToWidth={false}
          width={chartWidth}
        />
      </ScrollView>
    </View>
  )
}

const $chartHeader: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: spacing.sm,
})

const $chartWrapper: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  backgroundColor: "transparent",
  paddingVertical: spacing.md,
  gap: spacing.md,
})

const $headerValue: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
})

const $rangeRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  gap: spacing.md,
})

const $rangeText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $axisLabel: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.textDim,
  fontFamily: typography.primary.normal,
  width: 60,
})

const $chartScrollContent: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingBottom: spacing.xs,
  paddingLeft: spacing.md,
})

const $placeholderContainer: ThemedStyle<ViewStyle> = ({ spacing, colors }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.lg,
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: spacing.xxl,
  paddingHorizontal: spacing.lg,
  gap: spacing.xs,
})

const $placeholderLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  textAlign: "center",
})

const $errorLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.angry500,
  textAlign: "center",
})
