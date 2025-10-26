import { FC, useCallback, useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from "react-native"
import * as Clipboard from "expo-clipboard"
import { Feather } from "@expo/vector-icons"
import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker"
import { useQuery } from "@tanstack/react-query"
import { format, isSameDay, startOfDay } from "date-fns"

import { Button } from "@/components/Button"
import { Icon } from "@/components/Icon"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import Config from "@/config"
import { conversionService } from "@/services/Conversion/ConversionService.api"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  selectAmountAud,
  selectBaseCurrency,
  setAmountAud,
  setPresetAmount,
} from "@/store/slices/converterSlice"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

type CurrencyMeta = { name: string; symbol: string; flag: string }

const PRESET_AMOUNTS = [100, 1000, 10000]

const currencyCatalog: Record<string, CurrencyMeta> = {
  AUD: { name: "Australian Dollar", symbol: "$", flag: "🇦🇺" },
  CAD: { name: "Canadian Dollar", symbol: "$", flag: "🇨🇦" },
  EUR: { name: "Euro", symbol: "€", flag: "🇪🇺" },
  GBP: { name: "British Pound", symbol: "£", flag: "🇬🇧" },
  NZD: { name: "New Zealand Dollar", symbol: "$", flag: "🇳🇿" },
  USD: { name: "US Dollar", symbol: "$", flag: "🇺🇸" },
}

const TARGET_CODES = Config.targetCurrencies ?? ["CAD", "EUR", "GBP", "NZD", "USD"]

const formatCurrencyAmount = (code: string, value?: number) => {
  if (value === undefined || Number.isNaN(value)) return "—"
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    return value.toFixed(2)
  }
}
const sanitizeAmountInput = (value: string) => {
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

const today = startOfDay(new Date())

export const CurrenciesScreen: FC = () => {
  const { themed, theme } = useAppTheme()
  const dispatch = useAppDispatch()

  const baseCurrencyFromStore = useAppSelector(selectBaseCurrency)
  const baseCurrency = baseCurrencyFromStore || Config.defaultBaseCurrency || "AUD"

  const amountFromStore = useAppSelector(selectAmountAud)
  const [amountInput, setAmountInput] = useState<string>(
    amountFromStore ? String(amountFromStore) : "",
  )

  const [selectedDate, setSelectedDate] = useState<Date>(today)
  const [showIosDatePicker, setShowIosDatePicker] = useState(false)
  const [copiedCurrency, setCopiedCurrency] = useState<string | null>(null)

  const hasExchangeKey = Boolean(Config.openExchangeRatesAppId)
  const dateKey = useMemo(() => format(selectedDate, "yyyy-MM-dd"), [selectedDate])
  const isTodaySelection = isSameDay(selectedDate, today)
  const queryDate = isTodaySelection ? undefined : dateKey

  const ratesQuery = useQuery({
    queryKey: ["conversion", baseCurrency, queryDate],
    queryFn: () =>
      conversionService.convert({
        baseCurrency,
        targetCurrencies: TARGET_CODES,
        date: queryDate,
      }),
    staleTime: 1000 * 60 * 10,
    enabled: hasExchangeKey,
    retry: 1,
  })

  const amountValue = useMemo(() => {
    const normalized = amountInput === "" ? "0" : amountInput
    const parsed = Number.parseFloat(normalized)
    return Number.isFinite(parsed) ? parsed : 0
  }, [amountInput])

  const conversions = useMemo(() => {
    if (!ratesQuery.data?.rates) return []

    return TARGET_CODES.filter((code) => code !== baseCurrency).map((code) => {
      const rate = ratesQuery.data?.rates?.[code]
      const convertedAmount = rate !== undefined ? rate * amountValue : undefined

      return {
        code,
        name: currencyCatalog[code]?.name ?? code,
        flag: currencyCatalog[code]?.flag ?? "",
        rate,
        convertedAmount,
      }
    })
  }, [ratesQuery.data?.rates, baseCurrency, amountValue])

  const amountDisplay = useMemo(() => {
    const length = (amountInput || "0").replace(/\s/g, "").length

    if (length <= 6) return { fontSize: 28, numberOfLines: 1 as const }
    if (length <= 12) return { fontSize: 24, numberOfLines: 1 as const }
    if (length <= 18) return { fontSize: 20, numberOfLines: 2 as const }
    return { fontSize: 18, numberOfLines: 3 as const }
  }, [amountInput])

  const amountInputLayout = useMemo(() => {
    const lineHeight = amountDisplay.fontSize * 1.25
    const minHeight = lineHeight * amountDisplay.numberOfLines
    return { lineHeight, minHeight }
  }, [amountDisplay])

  const handleAmountChange = (rawValue: string) => {
    const sanitized = sanitizeAmountInput(rawValue)
    setAmountInput(sanitized)
    const numeric = Number.parseFloat(sanitized || "0")
    dispatch(setAmountAud(Number.isFinite(numeric) ? numeric : 0))
  }

  const handlePresetPress = (value: number) => {
    const nextValue = String(value)
    setAmountInput(nextValue)
    dispatch(setPresetAmount(value))
  }

  const handleCopyAmount = useCallback(async (code: string, formattedAmount: string) => {
    try {
      await Clipboard.setStringAsync(formattedAmount)
      setCopiedCurrency(code)
    } catch (error) {
      console.warn("Failed to copy amount", error)
    }
  }, [])

  useEffect(() => {
    if (!copiedCurrency) return
    const timeout = setTimeout(() => setCopiedCurrency(null), 2000)
    return () => clearTimeout(timeout)
  }, [copiedCurrency])

  const applyDateSelection = (date: Date | undefined, shouldClose = true) => {
    if (!date) return
    setSelectedDate(startOfDay(date))
    if (shouldClose) setShowIosDatePicker(false)
  }

  const handleCalendarPress = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: selectedDate,
        mode: "date",
        display: "calendar",
        maximumDate: today,
        onChange: (event: DateTimePickerEvent, date?: Date) => {
          if (event.type === "set" && date) {
            applyDateSelection(date)
          }
        },
      })
    } else {
      setShowIosDatePicker(true)
    }
  }

  const closeIosPicker = () => setShowIosDatePicker(false)

  const dateLabel = isTodaySelection
    ? `${format(selectedDate, "MMM d, yyyy")}`
    : `${format(selectedDate, "MMM d, yyyy")}`

  const lastUpdated = ratesQuery.data?.timestamp
    ? format(
        new Date(ratesQuery.data.timestamp * 1000),
        isTodaySelection ? "MMM d, yyyy • h:mm a" : "MMM d, yyyy",
      )
    : undefined

  return (
    <Screen
      preset="scroll"
      safeAreaEdges={["top"]}
      contentContainerStyle={themed($screenContentContainer)}
    >
      <View style={themed($headerRow)}>
        <View>
          <Text preset="heading" text="Convert" style={themed($title)} />
          <Text text="Live AUD rates at a glance" style={themed($subtitle)} />
        </View>

        <Pressable
          onPress={handleCalendarPress}
          accessibilityRole="button"
          style={themed($calendarButton)}
        >
          <Feather name="calendar" size={20} color={theme.colors.text} />
        </Pressable>
      </View>

      <View style={themed($conversionCard)}>
        <View style={themed($baseRow)}>
          <View style={themed($baseInfo)}>
            <View style={themed($baseBadge)}>
              <Text
                text={`${currencyCatalog[baseCurrency]?.flag ?? ""} ${baseCurrency}`}
                weight="semiBold"
                style={themed($baseCode)}
              />
              <Icon icon="caretRight" size={12} color={theme.colors.textDim} />
            </View>
            <Text
              text={currencyCatalog[baseCurrency]?.name ?? baseCurrency}
              style={themed($baseName)}
            />
          </View>

          <View style={themed($amountInputWrapper)}>
            <TextInput
              value={amountInput}
              onChangeText={handleAmountChange}
              placeholder="1000"
              keyboardType="default"
              inputMode="decimal"
              style={[
                themed($amountInput),
                {
                  fontSize: amountDisplay.fontSize,
                  lineHeight: amountInputLayout.lineHeight,
                  minHeight: amountInputLayout.minHeight,
                },
              ]}
              multiline
              numberOfLines={5}
              textAlignVertical={amountDisplay.numberOfLines > 1 ? "top" : "center"}
              // blurOnSubmit={false}
              scrollEnabled={true}
              autoCorrect={false}
              autoCapitalize="none"
              textBreakStrategy="balanced"
              returnKeyType="done"
            />
          </View>
        </View>

        <View style={themed($dateHighlight)}>
          <Feather name="clock" size={14} color={theme.colors.palette.secondary500} />
          <Text text={dateLabel} size="xs" style={themed($dateHighlightText)} />
        </View>
        {lastUpdated && (
          <Text text={`Last updated ${lastUpdated}`} size="xs" style={themed($timestamp)} />
        )}
      </View>

      <View style={themed($presetRow)}>
        {PRESET_AMOUNTS.map((value) => {
          const isActive = Number.parseFloat(amountInput || "0") === value
          return (
            <Button
              key={value}
              text={formatCurrencyAmount(baseCurrency, value)}
              onPress={() => handlePresetPress(value)}
              style={themed([$chip, isActive && $chipActive])}
              textStyle={themed([$chipText, isActive && $chipTextActive])}
            />
          )
        })}
      </View>

      {!hasExchangeKey && (
        <View style={themed($messageCard)}>
          <Text
            text="Add EXPO_PUBLIC_OPEN_EXCHANGE_RATES_APP_ID to see live conversion data."
            style={themed($messageText)}
          />
        </View>
      )}

      {ratesQuery.isError && hasExchangeKey && (
        <View style={themed($messageCard)}>
          <Text
            text="We couldn’t load the latest rates. Check your connection and try again."
            style={themed($messageText)}
          />
          <Button text="Retry" onPress={() => ratesQuery.refetch()} style={themed($retryButton)} />
        </View>
      )}

      {ratesQuery.isPending && hasExchangeKey ? (
        <View style={themed($loadingState)}>
          <ActivityIndicator size="large" />
          <Text text="Fetching the latest exchange rates…" style={themed($messageText)} />
        </View>
      ) : (
        <View style={themed($conversionList)}>
          {conversions.length === 0 ? (
            <View style={themed($emptyStateCard)}>
              <Text
                text="No conversion data available yet. Try entering an amount or refreshing the rates."
                style={themed($messageText)}
              />
              {hasExchangeKey && (
                <Button
                  text="Refresh"
                  onPress={() => ratesQuery.refetch()}
                  style={themed($retryButton)}
                />
              )}
            </View>
          ) : (
            conversions.map((conversion) => {
              const formattedAmount = formatCurrencyAmount(
                conversion.code,
                conversion.convertedAmount,
              )
              const sanitizedLength = formattedAmount.replace(/[^0-9.-]/g, "").length
              const amountFontSize =
                sanitizedLength > 20
                  ? 16
                  : sanitizedLength > 16
                    ? 18
                    : sanitizedLength > 12
                      ? 20
                      : 22

              return (
                <Pressable key={conversion.code} style={themed($conversionRow)}
                onLongPress={() => handleCopyAmount(conversion.code, formattedAmount)}

                >
                  <View style={themed($conversionLeft)}>
                    <Text
                      text={`${conversion.flag} ${conversion.code}`}
                      weight="semiBold"
                      size="md"
                    />
                    <Text text={conversion.name} size="xs" style={themed($conversionName)} />
                    <Text
                        text={copiedCurrency === conversion.code ? "Copied!" : "Long Press to copy"}
                        size="xxs"
                        style={themed([
                          $copyHint,
                          copiedCurrency === conversion.code && $copyHintActive,
                        ])}
                      />
                  </View>

                  <View style={themed($conversionValues)}>
                    <Pressable
                      accessibilityRole="button"
                      style={themed($conversionAmountPressable)}
                    >
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        nestedScrollEnabled
                        style={{ maxHeight: amountFontSize * 1.6, minWidth: 0 }}
                        // contentContainerStyle={themed($conversionAmountScroll)}
                      >
                        <Text
                          text={formattedAmount}
                          weight="bold"
                          size="md"
                          style={[themed($conversionAmount), { fontSize: amountFontSize }]}
                          numberOfLines={1}
                        />
                      </ScrollView>
            
                    </Pressable>
                    <Text
                      text={
                        conversion.rate !== undefined
                          ? `1 ${baseCurrency} = ${conversion.rate.toFixed(4)} ${conversion.code}`
                          : "Rate unavailable"
                      }
                      size="xs"
                      style={themed($conversionRate)}
                    />
                  </View>
                </Pressable>
              )
            })
          )}
        </View>
      )}

      {Platform.OS === "ios" && showIosDatePicker && (
        <Modal transparent animationType="fade" onRequestClose={closeIosPicker}>
          <View style={themed($modalOverlay)}>
            <View style={themed($modalContent)}>
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="inline"
                maximumDate={today}
                onChange={(_, date) => applyDateSelection(date, false)}
              />
              <Button text="Done" onPress={closeIosPicker} style={themed($modalButton)} />
            </View>
          </View>
        </Modal>
      )}
    </Screen>
  )
}

const $screenContentContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.lg,
  paddingBottom: spacing.xxl,
  gap: spacing.lg,
})

const $headerRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: spacing.md,
})

const $title: ThemedStyle<TextStyle> = () => ({
  textTransform: "capitalize",
})

const $subtitle: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $logoutButton: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.md,
  borderRadius: spacing.lg,
})

const $conversionCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.lg,
  padding: spacing.lg,
  shadowColor: colors.palette.neutral900,
  shadowOpacity: 0.05,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 10 },
  elevation: 4,
  gap: spacing.sm,
})

const $baseRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: spacing.lg,
})

const $baseInfo: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.xxxs,
})

const $baseBadge: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  borderRadius: spacing.xl,
  backgroundColor: colors.palette.secondary100,
  paddingHorizontal: spacing.sm,
  paddingVertical: spacing.xxs,
  gap: spacing.xxxs,
})

const $baseCode: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.palette.secondary500,
  fontFamily: typography.primary.semiBold,
})

const $baseName: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $amountInputWrapper: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "flex-end",
  backgroundColor: colors.palette.neutral200,
  borderRadius: spacing.lg,
  paddingHorizontal: spacing.sm,
  paddingVertical: spacing.xs,
  gap: spacing.sm,
  width: "45%",
  minHeight: 64,
})

const $amountInput: ThemedStyle<TextStyle> = ({ typography }) => ({
  flex: 1,
  fontFamily: typography.primary.semiBold,
  fontSize: 24,
  textAlign: "right",
  padding: 0,
})

const $calendarButton: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  width: 40,
  height: 40,
  borderRadius: spacing.lg,
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: colors.palette.neutral100,
})

const $dateHighlight: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  alignSelf: "flex-start",
  gap: spacing.xxs,
  paddingHorizontal: spacing.sm,
  paddingVertical: spacing.xxs,
  borderRadius: spacing.lg,
  backgroundColor: colors.palette.secondary100,
})

const $dateHighlightText: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.palette.secondary500,
  fontFamily: typography.primary.medium,
})

const $timestamp: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $presetRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: spacing.sm,
})

const $chip: ThemedStyle<ViewStyle> = ({ colors }) => ({
  borderRadius: 999,
  // paddingHorizontal: spacing.md,
  backgroundColor: colors.palette.neutral100,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: colors.palette.neutral300,
})

const $chipActive: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.primary500,
  borderColor: colors.palette.primary500,
})

const $chipText: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.text,
  fontFamily: typography.primary.medium,
})

const $chipTextActive: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.palette.neutral100,
  fontFamily: typography.primary.semiBold,
})

const $messageCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.accent100,
  borderColor: colors.palette.accent200,
  borderWidth: 1,
  borderRadius: spacing.lg,
  padding: spacing.lg,
  gap: spacing.sm,
})

const $messageText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral700,
})

const $retryButton: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  alignSelf: "flex-start",
  paddingHorizontal: spacing.lg,
  borderRadius: spacing.lg,
})

const $loadingState: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  minHeight: 180,
  justifyContent: "center",
  alignItems: "center",
  gap: spacing.sm,
})

const $conversionList: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.md,
})

const $emptyStateCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.lg,
  borderWidth: 1,
  borderColor: colors.palette.neutral300,
  padding: spacing.lg,
  gap: spacing.sm,
  alignItems: "flex-start",
})

const $conversionRow: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: colors.palette.neutral100,
  paddingHorizontal: spacing.lg,
  paddingVertical: spacing.md,
  borderRadius: spacing.lg,
  borderWidth: 1,
  borderColor: colors.palette.neutral300,
  shadowColor: colors.palette.neutral900,
  shadowOpacity: 0.04,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
  gap: spacing.md,
})

const $conversionLeft: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.xxxs,
  flex: 1,
})

const $conversionName: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $conversionValues: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flex: 1,
  minWidth: 0,
  alignItems: "flex-end",
  gap: spacing.xxxs,
})

const $conversionAmountPressable: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flex: 1,
  minWidth: 0,
  alignItems: "flex-end",
  gap: spacing.xxxs,
})

const $conversionAmountScroll: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexGrow: 1,
  minWidth: 0,
  paddingRight: spacing.sm,
})

const $conversionAmount: ThemedStyle<TextStyle> = ({ typography }) => ({
  fontFamily: typography.primary.semiBold,
})

const $conversionRate: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $copyHint: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.textDim,
  fontFamily: typography.primary.normal,
})

const $copyHintActive: ThemedStyle<TextStyle> = ({ colors, typography }) => ({
  color: colors.palette.primary500,
  fontFamily: typography.primary.medium,
})

const $modalOverlay: ThemedStyle<ViewStyle> = ({ colors }) => ({
  flex: 1,
  backgroundColor: colors.palette.neutral800 + "80",
  alignItems: "center",
  justifyContent: "center",
})

const $modalContent: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.lg,
  padding: spacing.lg,
  width: "80%",
  gap: spacing.md,
})

const $modalButton: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  alignSelf: "flex-end",
  borderRadius: spacing.lg,
  paddingHorizontal: spacing.lg,
})
