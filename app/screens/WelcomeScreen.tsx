import { FC } from "react"
import { Image, ImageStyle, TextStyle, ViewStyle } from "react-native"

import { Button } from "@/components/Button"
import { Glass } from "@/components/Glass"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { isRTL } from "@/i18n"
import type { AppStackScreenProps } from "@/navigators/navigationTypes"
import { useAppDispatch } from "@/store/hooks"
import { logout, setAuthToken } from "@/store/slices/authSlice"
import { useAppTheme } from "@/theme/context"
import { $styles } from "@/theme/styles"
import type { ThemedStyle } from "@/theme/types"
import { useHeader } from "@/utils/useHeader"
import { useSafeAreaInsetsStyle } from "@/utils/useSafeAreaInsetsStyle"

const welcomeLogo = require("@assets/images/logo.png")
const welcomeFace = require("@assets/images/welcome-face.png")

interface WelcomeScreenProps extends AppStackScreenProps<"Welcome"> {}

export const WelcomeScreen: FC<WelcomeScreenProps> = function WelcomeScreen(_props) {
  const { themed, theme } = useAppTheme()

  // const { navigation } = _props
  const dispatch = useAppDispatch()

  function goNext() {
    dispatch(setAuthToken("authenticated"))
  }

  useHeader(
    {
      rightTx: "common:logOut",
      onRightPress: () => dispatch(logout()),
    },
    [dispatch],
  )

  const $bottomContainerInsets = useSafeAreaInsetsStyle(["bottom"])

  return (
    <Screen preset="fixed" safeAreaEdges={["top"]} contentContainerStyle={themed($container)}>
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
        <Button text="Start Converting" preset="filled" onPress={handleStart} />
        <Text text="v0.1 • Powered by Kundan Ray" style={themed($footnote)} />
      </View>
    </Screen>
  )
}

const $topContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexShrink: 1,
  flexGrow: 1,
  flexBasis: "57%",
  justifyContent: "center",
  paddingHorizontal: spacing.lg,
})

const $bottomContainer: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexShrink: 1,
  flexGrow: 0,
  flexBasis: "43%",
  backgroundColor: colors.palette.neutral100,
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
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
