# Folio — agent guide

Daily diary app, Android-first, React Native + Expo. Read [`docs/product.md`](docs/product.md) and [`docs/architecture.md`](docs/architecture.md) before changing behavior or structure, and [`docs/design/screens.md`](docs/design/screens.md) before touching UI. Decisions and their reasons live in [`docs/adr/`](docs/adr/); do not reverse one silently — propose a new ADR that supersedes it.

## Language

Everything is English: UI strings, code, identifiers, comments, docs, commit messages.

## Stack (do not swap without an ADR)

Expo (New Architecture, dev build, no Expo Go) · TypeScript strict · Bun · Expo Router · `react-native-enriched-markdown` · Unistyles 3 · `expo-sqlite` + Drizzle · `react-native-mmkv` · Gesture Handler + Reanimated · i18next · Maestro.

Not used, on purpose: WebView of any kind, Tailwind/NativeWind, global state libraries, backend/Firebase (phase 2 only, see ADR 0002), unit test frameworks.

## Architecture rules

1. UI never imports `src/db`. Entry access goes through `src/features/entries`.
2. Only `src/features/editor` imports `react-native-enriched-markdown`. The rest of the app sees `markdown: string`.
3. Colors, fonts, sizes and spacing come only from `src/theme/tokens.ts`. No hardcoded style values.
4. Dates cross boundaries as `LocalDate` strings (`YYYY-MM-DD`). All date math lives in `src/lib/dates.ts`.
5. No user-facing string outside `src/i18n/locales/en.json`.
6. Database stays in internal app storage.

## Product rules that code must enforce

- One entry per day; future days are unreachable; earliest day is `min(firstOpenDate - BACKFILL_DAYS, oldestEntryDate)`.
- A page's date is fixed when it is opened; never recompute it on midnight.
- Autosave is silent. Empty content deletes the row. Delete is hard delete behind confirmation.
- Swipe between days is disabled while the editor is focused.
- Editor formats: bold, italic, Title, Subtitle, bulleted list, numbered list, `==highlight==`. Nothing else.

## Code style

- `function` declarations; arrow functions only for callbacks.
- Always braces on `if`/`else`/`for`/`while`.
- No single-letter identifiers (loop counter `index`; `e` allowed for event params).
- Avoid comments in code; document in `docs/` instead.
- Prettier + ESLint must pass.

## Workflow

- Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`). No co-author trailers.
- CI runs lint + typecheck. Run the Maestro flows locally for anything touching editor, pager, persistence or backup.
- New dependency with native code → confirm New Architecture support and Expo SDK compatibility first.
