import { storage, storageKeys } from "@/lib/storage";
import type { ThemeName } from "@/theme/tokens";

export type ThemePreference = "system" | ThemeName;

const themePreferences: readonly ThemePreference[] = ["system", "light", "dark"];

export function isThemePreference(value: string | undefined): value is ThemePreference {
  return themePreferences.includes(value as ThemePreference);
}

export function readThemePreference(): ThemePreference {
  const value = storage.getString(storageKeys.theme);
  return isThemePreference(value) ? value : "system";
}
