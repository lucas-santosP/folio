import { privacyPolicyEn } from "./en";
import type { PrivacyPolicy } from "./types";

export type { PolicyBlock, PolicyListItem, PolicySection, PrivacyPolicy } from "./types";

export const privacyPolicies = {
  en: privacyPolicyEn,
} satisfies Record<string, PrivacyPolicy>;

export type PrivacyPolicyLocale = keyof typeof privacyPolicies;

const defaultLocale: PrivacyPolicyLocale = "en";

function languageOf(tag: string): string {
  return tag.toLowerCase().split(/[-_]/)[0] ?? "";
}

export function privacyPolicyFor(languageTag: string): PrivacyPolicy {
  const locales = Object.keys(privacyPolicies) as PrivacyPolicyLocale[];
  const normalized = languageTag.toLowerCase().replace("_", "-");
  const exact = locales.find((locale) => locale.toLowerCase() === normalized);
  const sameLanguage = locales.find((locale) => languageOf(locale) === languageOf(normalized));
  return privacyPolicies[exact ?? sameLanguage ?? defaultLocale];
}
