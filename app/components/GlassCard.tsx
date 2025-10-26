import { FC, PropsWithChildren } from "react"
import { StyleProp, View, ViewStyle } from "react-native"

import { Glass } from "@/components/Glass"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

export interface GlassCardProps extends PropsWithChildren<{ style?: StyleProp<ViewStyle> }> {}

export const GlassCard: FC<GlassCardProps> = ({ children, style }) => {
  const { themed } = useAppTheme()
  return (
    <View style={themed($cardWrapper)}>
      <Glass intensity={22} style={themed([$card, style as ViewStyle])}>{children}</Glass>
    </View>
  )
}

const $cardWrapper: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  padding: spacing.md,
})

const $card: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  maxWidth: 520,
  width: "100%",
  alignSelf: "center",
  padding: spacing.lg,
  borderRadius: 24,
})


