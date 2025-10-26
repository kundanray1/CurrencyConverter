import { FC, PropsWithChildren } from "react"
import { ViewStyle } from "react-native"
import { BlurView } from "expo-blur"

import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

export interface GlassProps extends PropsWithChildren<{ style?: ViewStyle; intensity?: number }> {}

export const Glass: FC<GlassProps> = ({ children, style, intensity = 70 }) => {
  const { themed } = useAppTheme()
  return (
    <BlurView intensity={intensity} tint="default" style={themed([$glass, style])}>
      {children}
    </BlurView>
  )
}

const $glass: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  // Stronger frost for higher contrast on light backgrounds
  backgroundColor: "rgba(255, 255, 255, 0.4)",
  borderRadius: spacing.md,
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.3)",
  overflow: "hidden",
})

