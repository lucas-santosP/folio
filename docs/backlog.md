# Backlog

Items move to GitHub Issues once implementation starts.

## Near future

| Item              | Notes                                                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| Search            | SQLite FTS5 over plain text extracted from markdown. Entry point on the Days screen, results with highlighted snippet |
| Daily reminder    | Local scheduled notification via `expo-notifications`, off by default, user picks the time. No server                 |
| pt-BR translation | Add `pt-BR.json`; i18n structure already in place                                                                     |
| EAS Build         | Free plan. Local builds until then                                                                                    |

## Later

| Item                                 | Notes                                                                                                 |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Cloud sync (E2EE)                    | Phase 2. Fully specified in [ADR 0002](adr/0002-cloud-sync-e2ee-firebase.md)                          |
| Text colors                          | Blocked: `react-native-enriched-markdown` has no text color support. Store as theme tokens, never hex |
| Statistics                           | Streak, total words, days written                                                                     |
| Word counter                         | Tied to statistics                                                                                    |
| Biometric app lock                   | Optional, off by default, `expo-local-authentication`                                                 |
| Collapse empty-day runs in Days list | "Sep 12–18 · 7 empty days", tap to expand. Only if the list gets too long                             |
| Fast scroll by month in Days list    | For multi-year diaries                                                                                |
| Keep losing version on sync conflict | Sync phase 2 refinement over plain last-write-wins                                                    |
| Key transfer by QR code              | Sync phase 2: move the data key between devices without typing the recovery key                       |
| Passkey PRF key derivation           | Sync phase 2: needs a technical spike; RN support immature                                            |
| iOS release                          | Apple Sign-In required only if third-party login exists                                               |
