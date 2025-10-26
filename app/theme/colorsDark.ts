const palette = {
  neutral900: "#FFFFFF",
  neutral800: "#E8EEF8",
  neutral700: "#C6D2E3",
  neutral600: "#9FB0C6",
  neutral500: "#7A8AA8",
  neutral400: "#4D5B7C",
  neutral300: "#2B3550",
  neutral200: "#1A2236",
  neutral100: "#0D1324",

  primary600: "#C7F3E1",
  primary500: "#9DEBCD",
  primary400: "#6BDEB5",
  primary300: "#32D19A",
  primary200: "#14C38E",
  primary100: "#0E9E74",

  secondary500: "#CFE8FF",
  secondary400: "#A7D4FF",
  secondary300: "#75BDFF",
  secondary200: "#3FA5FF",
  secondary100: "#1A94FF",

  accent500: "#FFE9A6",
  accent400: "#FFDD73",
  accent300: "#FFCF3D",
  accent200: "#FFC107",
  accent100: "#E0A800",

  angry100: "#F9D3D1",
  angry500: "#D32F2F",

  overlay20: "rgba(13, 19, 36, 0.2)",
  overlay50: "rgba(13, 19, 36, 0.5)",
} as const

export const colors = {
  palette,
  transparent: "rgba(0, 0, 0, 0)",
  text: palette.neutral800,
  textDim: palette.neutral600,
  background: palette.neutral200,
  border: palette.neutral400,
  tint: palette.primary300,
  tintInactive: palette.neutral300,
  separator: palette.neutral300,
  error: palette.angry500,
  errorBackground: palette.angry100,
} as const
