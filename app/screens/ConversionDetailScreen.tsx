import { FC, useMemo } from "react"
import { Pressable, RefreshControl, View, type TextStyle, type ViewStyle } from "react-native"
import { useQuery } from "@tanstack/react-query"
import { format, parseISO, subDays } from "date-fns"

import { ConversionChart } from "@/components/ConversionChart"
import { Icon } from "@/components/Icon"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import Config from "@/config"
import { translate } from "@/i18n/translate"
import type { AppStackScreenProps } from "@/navigators/navigationTypes"
import { conversionService } from "@/services/Conversion/ConversionService.api"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import { formatCurrencyValue, formatRate } from "@/utils/currency"

type ConversionDetailScreenProps = AppStackScreenProps<"ConversionDetails">

export const ConversionDetailScreen: FC<ConversionDetailScreenProps> = ({ navigation, route }) => {
  const { themed, theme } = useAppTheme()

  const {
    baseCurrency,
    targetCurrency,
    targetName,
    targetFlag,
    amount,
    convertedAmount,
    rate,
    snapshotDate,
  } = route.params

  const hasExchangeKey = Boolean(Config.openExchangeRatesAppId)
  const endDateIso = snapshotDate ?? format(new Date(), "yyyy-MM-dd")
  const endDate = useMemo(() => parseISO(endDateIso), [endDateIso])
  const startDateIso = useMemo(() => format(subDays(endDate, 13), "yyyy-MM-dd"), [endDate])

  const historicalQuery = useQuery({
    queryKey: ["historicalRates", baseCurrency, targetCurrency, startDateIso, endDateIso],
    queryFn: () =>
      conversionService.historicalSeries({
        baseCurrency,
        targetCurrency,
        startDate: startDateIso,
        endDate: endDateIso,
      }),
    enabled: hasExchangeKey,
    staleTime: 1000 * 60 * 30,
  })

  const latestRate = useMemo(() => {
    if (rate && Number.isFinite(rate)) return rate
    const historicalLatest = historicalQuery.data?.points.at(-1)?.rate
    return historicalLatest && Number.isFinite(historicalLatest) ? historicalLatest : undefined
  }, [rate, historicalQuery.data?.points])

  const computedConverted = useMemo(() => {
    if (convertedAmount && Number.isFinite(convertedAmount)) return convertedAmount
    if (amount === undefined || latestRate === undefined) return undefined
    return amount * latestRate
  }, [amount, convertedAmount, latestRate])

  const formattedDate = useMemo(() => format(endDate, "MMM d, yyyy"), [endDate])

  const chartError = useMemo(() => {
    if (!hasExchangeKey && !historicalQuery.isLoading) {
      return translate("currencies:chart.missingKey")
    }
    if (historicalQuery.isError) {
      return translate("currencies:chart.error")
    }
    return undefined
  }, [hasExchangeKey, historicalQuery.isError, historicalQuery.isLoading])

  const isFetching = historicalQuery.isPending || historicalQuery.isFetching

  return (
    <Screen
      preset="scroll"
      safeAreaEdges={["top", "bottom"]}
      ScrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={historicalQuery.isLoading}
            onRefresh={historicalQuery.refetch}
          />
        ),
      }}
      contentContainerStyle={themed($scrollContent)}
    >
      <View style={themed($headerRow)}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={themed($backButton)}
        >
          <Icon icon="caretLeft" size={16} color={theme.colors.text} />
        </Pressable>
        <View style={themed($headerContent)}>
          <Text
            preset="heading"
            text={`${targetFlag ?? ""} ${targetCurrency}`}
            style={themed($headerTitle)}
          />
          <Text text={targetName} size="xs" style={themed($headerSubtitle)} />
        </View>
      </View>

      <View style={themed($summaryCard)}>
        <View style={themed($summaryItem)}>
          <Text tx="currencies:detail.base" size="xs" style={themed($summaryLabel)} />
          <Text text={`${baseCurrency}`} weight="semiBold" style={themed($summaryValue)} />
        </View>
        <View style={themed($summaryItem)}>
          <Text tx="currencies:detail.snapshot" size="xs" style={themed($summaryLabel)} />
          <Text text={formattedDate} style={themed($summaryValue)} />
        </View>
        {latestRate !== undefined && (
          <View style={themed($summaryItem)}>
            <Text tx="currencies:detail.rate" size="xs" style={themed($summaryLabel)} />
            <Text
              tx="currencies:rateLine"
              txOptions={{
                base: baseCurrency,
                rate: formatRate(latestRate),
                target: targetCurrency,
              }}
              style={themed($summaryValue)}
            />
          </View>
        )}
        {amount !== undefined && (
          <View style={themed($summaryItem)}>
            <Text tx="currencies:detail.amount" size="xs" style={themed($summaryLabel)} />
            <Text text={formatCurrencyValue(baseCurrency, amount)} style={themed($summaryValue)} />
          </View>
        )}
        {computedConverted !== undefined && (
          <View style={themed($summaryItem)}>
            <Text tx="currencies:detail.converted" size="xs" style={themed($summaryLabel)} />
            <Text
              text={formatCurrencyValue(targetCurrency, computedConverted)}
              style={themed($summaryValue)}
            />
          </View>
        )}
      </View>

      <ConversionChart
        points={historicalQuery.data?.points ?? []}
        loading={isFetching}
        errorMessage={chartError}
        accentColor={theme.colors.palette.secondary500}
      />

      {historicalQuery.isFetching && hasExchangeKey && (
        <View style={themed($refreshRow)}>
          <Text tx="currencies:detail.refreshing" size="xs" style={themed($refreshLabel)} />
        </View>
      )}
    </Screen>
  )
}

const $scrollContent: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.lg,
  paddingBottom: spacing.xxl,
  gap: spacing.lg,
})

const $headerRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.md,
})

const $backButton: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  padding: spacing.sm,
  borderRadius: spacing.lg,
  backgroundColor: colors.palette.neutral200,
})

const $headerContent: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.xxxs,
})

const $headerTitle: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
})

const $headerSubtitle: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $summaryCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.lg,
  padding: spacing.lg,
  gap: spacing.md,
  borderWidth: 1,
  borderColor: colors.palette.neutral300,
})

const $summaryItem: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.xxxs,
})

const $summaryLabel: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.textDim,
  fontFamily: typography.primary.normal,
})

const $summaryValue: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.text,
  fontFamily: typography.primary.medium,
})

const $refreshRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: spacing.xs,
})

const $refreshLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})
