import { useEffect } from "react";
import { AppState } from "react-native";
import { useMMKVString } from "react-native-mmkv";
import { UnistylesRuntime } from "react-native-unistyles";

import { syncReminder } from "@/features/reminder";
import i18n, {
  applyLanguagePreference,
  isLanguagePreference,
  readLanguagePreference,
  resolveLanguage,
  type LanguagePreference,
} from "@/i18n";
import { storage, storageKeys } from "@/lib/storage";
import type { FontScaleKey, ThemeName } from "@/theme/tokens";

export type ThemePreference = "system" | ThemeName;

const themePreferences: readonly ThemePreference[] = ["system", "light", "dark"];
const fontScales: readonly FontScaleKey[] = ["s", "m", "l", "xl"];

function isThemePreference(value: string | undefined): value is ThemePreference {
  return themePreferences.includes(value as ThemePreference);
}

function isFontScale(value: string | undefined): value is FontScaleKey {
  return fontScales.includes(value as FontScaleKey);
}

export function readThemePreference(): ThemePreference {
  const value = storage.getString(storageKeys.theme);
  return isThemePreference(value) ? value : "system";
}

export function readFontScale(): FontScaleKey {
  const value = storage.getString(storageKeys.fontScale);
  return isFontScale(value) ? value : "m";
}

export function applyThemePreference(preference: ThemePreference): void {
  if (preference === "system") {
    UnistylesRuntime.setAdaptiveThemes(true);
    return;
  }
  UnistylesRuntime.setAdaptiveThemes(false);
  UnistylesRuntime.setTheme(preference);
}

export function useThemePreference(): [ThemePreference, (preference: ThemePreference) => void] {
  const [value, setValue] = useMMKVString(storageKeys.theme, storage);
  function update(preference: ThemePreference) {
    setValue(preference);
    applyThemePreference(preference);
  }
  return [isThemePreference(value) ? value : "system", update];
}

export function useFontScale(): [FontScaleKey, (scale: FontScaleKey) => void] {
  const [value, setValue] = useMMKVString(storageKeys.fontScale, storage);
  return [isFontScale(value) ? value : "m", setValue];
}

export function useLanguagePreference(): [
  LanguagePreference,
  (preference: LanguagePreference) => void,
] {
  const [value, setValue] = useMMKVString(storageKeys.language, storage);
  function update(preference: LanguagePreference) {
    setValue(preference);
    applyLanguagePreference(preference)
      .then(() => syncReminder())
      .catch(() => undefined);
  }
  return [isLanguagePreference(value) ? value : "system", update];
}

export function useFollowSystemLanguage(): void {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        return;
      }
      const preference = readLanguagePreference();
      if (preference !== "system" || resolveLanguage(preference) === i18n.language) {
        return;
      }
      applyLanguagePreference(preference)
        .then(() => syncReminder())
        .catch(() => undefined);
    });
    return () => subscription.remove();
  }, []);
}
