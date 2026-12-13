import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import ptBR from "./locales/pt-BR.json";

export const resources = {
  en: { translation: en },
  "pt-BR": { translation: ptBR satisfies typeof en },
} as const;

type SupportedLanguage = keyof typeof resources;

const defaultLanguage: SupportedLanguage = "en";

const languageByCode: Partial<Record<string, SupportedLanguage>> = {
  en: "en",
  pt: "pt-BR",
};

function resolveLanguage(languageCode: string | null | undefined): SupportedLanguage {
  if (!languageCode) {
    return defaultLanguage;
  }
  return languageByCode[languageCode.toLowerCase()] ?? defaultLanguage;
}

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources,
  lng: resolveLanguage(getLocales()[0]?.languageCode),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
});

export default i18n;
