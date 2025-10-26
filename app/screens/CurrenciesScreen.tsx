import { FC, useMemo } from "react"
import { FlatList, TextStyle, View, ViewStyle } from "react-native"

import { Screen } from "@/components/Screen"
import { Button } from "@/components/Button"
import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import { useAppDispatch } from "@/store/hooks"
import { logout } from "@/store/slices/authSlice"

type Currency = { code: string; name: string }

const currencies: Currency[] = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
]

export const CurrenciesScreen: FC = () => {
  const { themed } = useAppTheme()
  const dispatch = useAppDispatch()

  const data = useMemo(() => currencies, [])

  return (
    <Screen preset="fixed" safeAreaEdges={["top"]}>
      <View style={themed($container)}>
        <View style={themed($headerRow)}>
          <Text preset="heading" tx="currencies:title" style={themed($title)} />
          <Button
            tx="common:logOut"
            preset="reversed"
            style={themed($logoutButton)}
            onPress={() => dispatch(logout())}
          />
        </View>
        <FlatList
          data={data}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => (
            <View style={themed($row)}>
              <Text preset="bold" text={item.code} />
              <Text text={item.name} style={themed($name)} />
            </View>
          )}
        />
      </View>
    </Screen>
  )
}

const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  padding: spacing.lg,
})

const $title: ThemedStyle<TextStyle> = ({ spacing }) => ({
  marginBottom: spacing.lg,
})

const $headerRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: spacing.md,
})

const $row: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingVertical: spacing.md,
  borderBottomWidth: 1,
  borderBottomColor: colors.palette.neutral200,
})

const $name: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $logoutButton: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  borderRadius: 28,
  paddingHorizontal: spacing.lg,
})
