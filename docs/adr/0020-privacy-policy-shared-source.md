# 0020 — Privacy policy: one translatable source, in the app and on the web

Status: Accepted · 2026-12-12

## Context

Sharing ([0017](0017-shared-day-links.md)) sends encrypted data to Google Firebase and serves pages from Cloudflare. Users need a privacy policy they can read at any time, including offline, and the Play Store needs it at a public URL. The policy must be translatable as the app gains languages (pt-BR is next). Keeping one copy in `en.json` and another on the web would drift.

## Decision

- **One source:** the policy text lives in `@folio/shared` (`packages/shared/src/privacy-policy/`), one typed file per locale (`en.ts`). Structure: title, last-updated line, summary, sections of paragraphs, lists (optional bold lead per item) and links. No markup, no HTML.
- **Locale choice:** `privacyPolicyFor(tag)` matches the exact tag, then the language (`pt-PT` → `pt-BR` when only `pt-BR` exists), then falls back to English.
- **In the app:** Settings footer → "Privacy policy" → `/privacy` route, rendered with native `Text` and theme tokens. Works offline. Uses the app's active language (`i18n.language`).
- **On the web:** the viewer serves the same text at `/privacy` (Pages rewrite), using `navigator.language`. The viewer footer links to it. This is the URL for the Play Console.
- **Open source:** the repository is public under GPL-3.0-or-later, and the policy says so with a link (`SOURCE_CODE_URL` in `@folio/shared`), so anyone can check how data is handled. Settings and the viewer footer link to it too.
- **Exception to "no user-facing string outside `en.json`":** the policy text is the only one. Screen chrome (the Settings link, back button) stays in `en.json`.
- **Adding a language:** add `<locale>.ts` typed as `PrivacyPolicy`, register it in `privacyPolicies`. The type and the shared tests catch missing parts. Translations are reviewed like the original; English stays the reference version.

## Consequences

- Changing the policy means editing `en.ts` (and every translation) and the last-updated line; merging to `main` publishes the web copy, the app copy ships with the next build.
- The viewer bundle grows by the policy text (a few KB).
- `docs/privacy-policy.md` only points to the source; it no longer holds the text.

## Alternatives rejected

- Policy in `en.json` plus a separate web page: two copies to keep in sync.
- Markdown files rendered in both apps: needs a Markdown renderer in React Native for one screen.
- Opening the web page from the app: needs a connection and a browser; no offline copy.
