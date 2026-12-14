import { StyleSheet } from "react-native-unistyles";

import { readThemePreference } from "@/features/settings/theme-preference";

import { colors, emotionColors, radii, spacing, textColors } from "./tokens";

const lightTheme = {
  colors: colors.light,
  textColors: textColors.light,
  emotionColors: emotionColors.light,
  spacing,
  radii,
};
const darkTheme = {
  colors: colors.dark,
  textColors: textColors.dark,
  emotionColors: emotionColors.dark,
  spacing,
  radii,
};

const appThemes = {
  light: lightTheme,
  dark: darkTheme,
};

type AppThemes = typeof appThemes;

declare module "react-native-unistyles" {
  export interface UnistylesThemes extends AppThemes {}
}

const preference = readThemePreference();

StyleSheet.configure({
  themes: appThemes,
  settings: preference === "system" ? { adaptiveThemes: true } : { initialTheme: preference },
});
