# 0012 — English by default, i18n from day one

Status: Accepted (amended by [0024](0024-pt-br-translation.md)) · 2026-09-28

## Decision

- Everything in this project is English: UI, code, comments, docs, commit messages.
- UI strings live in `src/i18n/locales/en.json` through `i18next` + `react-i18next`. No hardcoded user-facing strings.
- Device locale detection via `expo-localization`.
- Dates are formatted with `Intl` using the active locale.
- pt-BR is a near-future backlog item.
