import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import { storage, storageKeys } from "@/lib/storage";

import en from "./locales/en.json";
import ptBR from "./locales/pt-BR.json";

export const resources = {
  en: { translation: en },
  "pt-BR": { translation: ptBR satisfies typeof en },
} as const;

export type SupportedLanguage = keyof typeof resources;

export type LanguagePreference = "system" | SupportedLanguage;

export const languagePreferences: readonly LanguagePreference[] = ["system", "en", "pt-BR"];

const defaultLanguage: SupportedLanguage = "en";

const languageByCode: Partial<Record<string, SupportedLanguage>> = {
  en: "en",
  pt: "pt-BR",
};

function resolveDeviceLanguage(): SupportedLanguage {
  const languageCode = getLocales()[0]?.languageCode;
  if (!languageCode) {
    return defaultLanguage;
  }
  return languageByCode[languageCode.toLowerCase()] ?? defaultLanguage;
}

export function isLanguagePreference(value: string | undefined): value is LanguagePreference {
  return languagePreferences.includes(value as LanguagePreference);
}

export function readLanguagePreference(): LanguagePreference {
  const value = storage.getString(storageKeys.language);
  return isLanguagePreference(value) ? value : "system";
}

export function resolveLanguage(preference: LanguagePreference): SupportedLanguage {
  return preference === "system" ? resolveDeviceLanguage() : preference;
}

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources,
  lng: resolveLanguage(readLanguagePreference()),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
});

export async function applyLanguagePreference(preference: LanguagePreference): Promise<void> {
  await i18n.changeLanguage(resolveLanguage(preference));
}

export default i18n;
