import { StyleSheet } from "react-native-unistyles";

import { readThemePreference } from "@/features/settings/preferences";

import { colors, radii, spacing, textColors } from "./tokens";

const lightTheme = { colors: colors.light, textColors: textColors.light, spacing, radii };
const darkTheme = { colors: colors.dark, textColors: textColors.dark, spacing, radii };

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
