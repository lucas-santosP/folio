# 0025 — pt-BR translation, device language decides

Status: Accepted · 2026-12-13 · Amends [0012](0012-english-default-i18n.md) · Amended by [0027](0027-in-app-language-choice.md) (in-app language choice)

## Context

[0012](0012-english-default-i18n.md) kept the UI in English with i18n from day one and listed pt-BR as the next language ([#3](https://github.com/lucas-santosP/folio/issues/3)). The project rule "no user-facing string outside `en.json`" has to change to allow a second locale file without losing type safety.

## Decision

- **Locales:** `apps/mobile/src/i18n/locales/en.json` (reference) and `pt-BR.json`. Each file has the same keys. `en.json` stays the source of truth: new strings are added there first, then translated.
- **Typing:** `i18next.d.ts` still types `t()` from `en.json`. `index.ts` registers `pt-BR.json` with `satisfies typeof en`, so a key missing from `pt-BR.json` fails `bun run typecheck`.
- **Language choice:** the first device locale from `expo-localization` decides. Language code `pt` (any region: `pt-BR`, `pt-PT`, `pt-AO`…) maps to `pt-BR`; any other language gets English. `fallbackLng` is English, so a missing translation shows English instead of a key. No in-app language switch.
- **Plurals:** i18next suffixes `_one` / `_other` in both files. Portuguese also uses `one` for 0 ("0 dia"); no string in the app is shown with a count of 0.
- **Dates:** `src/lib/format.ts` formats with `Intl` and `i18n.language`. Weekdays and months are lower case in Portuguese ("sábado", "dezembro de 2026"), so headings capitalize only the first letter in `format.ts` (`formatDayParts`, `formatRowDay`, `formatMonthYear`, `formatFullDateTitle`). The `textTransform: "capitalize"` style was removed: it capitalizes every word ("Dezembro De 2026"). Dates inside sentences ("Expira em sábado, …") stay lower case.
- **Web viewer:** `apps/web` follows `navigator.language` with the same rule (`pt*` → pt-BR, else English), using a small typed dictionary in `apps/web/src/messages.ts` (no i18n library: about a dozen strings). It sets `<html lang>` at startup and formats the date with the resolved locale.
- **Privacy policy:** unchanged. It stays English-only in `@folio/shared` until a reviewed `pt-BR.ts` is added ([0020](0020-privacy-policy-shared-source.md)); `privacyPolicyFor("pt-BR")` falls back to English.

## Consequences

- Every new UI string needs an entry in both locale files; typecheck catches the missing one in `pt-BR.json`, but not an extra key left behind.
- Portuguese strings are longer. Layouts that hold text either wrap (`flex: 1` text columns, full-width sheet buttons) or were already sized for "Anticipation"; no token changed.
- Maestro flows run on an English device and keep asserting English text.

## Alternatives rejected

- Matching only `pt-BR` and sending `pt-PT` to English: a Portuguese reader understands pt-BR better than English.
- Walking every preferred device locale to find a supported one: the issue asked for the first locale to decide, which is also what Android shows the user as "the" language.
- `i18next` in the web viewer: a dependency and setup for a handful of strings.
- Translating the privacy policy now: legal text; needs its own review.
