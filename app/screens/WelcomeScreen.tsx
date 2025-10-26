import { FC } from "react"
import { View, ViewStyle, TextStyle } from "react-native"

import { Button } from "@/components/Button"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import type { AppStackScreenProps } from "@/navigators/navigationTypes"
import { useAppDispatch } from "@/store/hooks"
import { setAuthToken } from "@/store/slices/authSlice"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

interface WelcomeScreenProps extends AppStackScreenProps<"Welcome"> {}

const highlights = [
  "Convert AUD into five popular currencies instantly.",
  "Pick historical dates to see past exchange rates.",
  "Tap any result to copy the amount for quick sharing.",
]

export const WelcomeScreen: FC<WelcomeScreenProps> = function WelcomeScreen() {
  const { themed } = useAppTheme()
  const dispatch = useAppDispatch()

  const handleStart = () => {
    dispatch(setAuthToken("authenticated"))
  }

  return (
    <Screen
      preset="fixed"
      safeAreaEdges={["top"]}
      contentContainerStyle={themed($container)}
    >
      <View style={themed($header)}>
        <Text preset="heading" text="Currency Companion" style={themed($title)} />
        <Text
          text="Effortless AUD conversions with a clean, focused experience."
          style={themed($subtitle)}
        />
      </View>

      <View style={themed($card)}>
        <Text text="Here’s what awaits:" preset="bold" style={themed($cardTitle)} />
        <View style={themed($highlightList)}>
          {highlights.map((item) => (
            <Text key={item} text={`• ${item}`} style={themed($highlightItem)} />
          ))}
        </View>
      </View>

      <View style={themed($footer)}>
        <Button text="Start Converting" preset="reversed" onPress={handleStart} />
        <Text text="v0.1 • Powered by Open Exchange Rates" style={themed($footnote)} />
      </View>
    </Screen>
  )
}

const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flex: 1,
  paddingHorizontal: spacing.lg,
  paddingVertical: spacing.xl,
  justifyContent: "space-between",
  gap: spacing.xl,
})

const $header: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.sm,
})

const $title: ThemedStyle<TextStyle> = ({ typography }) => ({
  fontFamily: typography.primary.semiBold,
})

const $subtitle: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $card: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.lg,
  paddingHorizontal: spacing.lg,
  paddingVertical: spacing.lg,
  gap: spacing.md,
  shadowColor: colors.palette.neutral900,
  shadowOpacity: 0.04,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 8 },
  elevation: 3,
})

const $cardTitle: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
})

const $highlightList: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.xs,
})

const $highlightItem: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $footer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.sm,
})

const $footnote: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  textAlign: "center",
})

