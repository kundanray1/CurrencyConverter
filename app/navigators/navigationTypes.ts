import { ComponentProps } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"

// App Stack Navigator types
export type AppStackParamList = {
  Welcome: undefined
  Login: undefined
  Currencies: { amount?: number } | undefined
  ConversionDetails: {
    baseCurrency: string
    targetCurrency: string
    targetName: string
    targetFlag?: string
    amount?: number
    convertedAmount?: number
    rate?: number
    /**
     * ISO date string (yyyy-MM-dd) used for the table snapshot.
     * When omitted, today's date will be used.
     */
    snapshotDate?: string
  }
  // 🔥 Your screens go here
  // IGNITE_GENERATOR_ANCHOR_APP_STACK_PARAM_LIST
}

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  T
>

export interface NavigationProps
  extends Partial<ComponentProps<typeof NavigationContainer<AppStackParamList>>> {}
