const palette = {
  neutral100: "#FFFFFF",
  neutral200: "#F6F7F9",
  neutral300: "#E5E9F0",
  neutral400: "#D0D6E1",
  neutral500: "#A8B2C4",
  neutral600: "#6B728E",
  neutral700: "#3E4460",
  neutral800: "#151827",
  neutral900: "#000000",

  // Currency-focused greens and teals
  primary100: "#E6F8EF",
  primary200: "#C4F0DC",
  primary300: "#91E3C1",
  primary400: "#4FD7A2",
  primary500: "#14C38E",
  primary600: "#0E9E74",

  secondary100: "#E6F4FF",
  secondary200: "#CDE8FF",
  secondary300: "#9BD0FF",
  secondary400: "#61B7FF",
  secondary500: "#1A94FF",

  // Accent gold for currency highlights
  accent100: "#FFF8E1",
  accent200: "#FFEDB3",
  accent300: "#FFE180",
  accent400: "#FFD24D",
  accent500: "#FFC107",

  angry100: "#FDE2E1",
  angry500: "#D32F2F",

  overlay20: "rgba(21, 24, 39, 0.2)",
  overlay50: "rgba(21, 24, 39, 0.5)",
} as const

export const colors = {
  /**
   * The palette is available to use, but prefer using the name.
   * This is only included for rare, one-off cases. Try to use
   * semantic names as much as possible.
   */
  palette,
  /**
   * A helper for making something see-thru.
   */
  transparent: "rgba(0, 0, 0, 0)",
  /**
   * The default text color in many components.
   */
  text: palette.neutral800,
  /**
   * Secondary text information.
   */
  textDim: palette.neutral600,
  /**
   * The default color of the screen background.
   */
  background: palette.neutral200,
  /**
   * The default border color.
   */
  border: palette.neutral400,
  /**
   * The main tinting color.
   */
  tint: palette.primary500,
  /**
   * The inactive tinting color.
   */
  tintInactive: palette.neutral300,
  /**
   * A subtle color used for lines.
   */
  separator: palette.neutral300,
  /**
   * Error messages.
   */
  error: palette.angry500,
  /**
   * Error Background.
   */
  errorBackground: palette.angry100,
} as const
