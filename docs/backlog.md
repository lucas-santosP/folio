# Backlog

Items move to GitHub Issues once implementation starts.

## Near future

| Item                       | Notes                                                                                                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search                     | SQLite FTS5 over plain text extracted from the content (`toPlainText`). Entry point on the Days screen, results with highlighted snippet                               |
| Daily reminder             | Local scheduled notification via `expo-notifications`, off by default, user picks the time. No server. [#4](https://github.com/lucas-santosP/folio/issues/4)           |
| pt-BR translation          | Add `pt-BR.json`; i18n structure already in place. [#3](https://github.com/lucas-santosP/folio/issues/3)                                                               |
| Draft APK releases from CI | When the deploy workflow builds a production APK, create a draft GitHub Release with the APK and checksums ([ADR 0024](adr/0024-automated-deploys-and-ota-updates.md)) |

## Later

| Item                                 | Notes                                                                                                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Cloud sync (E2EE)                    | Phase 2. Fully specified in [ADR 0002](adr/0002-cloud-sync-e2ee-firebase.md)                                          |
| Play Store release                   | Deferred: registration fee ([ADR 0023](adr/0023-apk-releases-on-github.md)). Needs listing, Data safety, `eas submit` |
| Statistics                           | Streak, total words, days written                                                                                     |
| Word counter                         | Tied to statistics                                                                                                    |
| Biometric app lock                   | Optional, off by default, `expo-local-authentication`                                                                 |
| Collapse empty-day runs in Days list | "Sep 12–18 · 7 empty days", tap to expand. Only if the list gets too long                                             |
| Fast scroll by month in Days list    | For multi-year diaries                                                                                                |
| Keep losing version on sync conflict | Sync phase 2 refinement over plain last-write-wins                                                                    |
| Key transfer by QR code              | Sync phase 2: move the data key between devices without typing the recovery key                                       |
| Passkey PRF key derivation           | Sync phase 2: needs a technical spike; RN support immature                                                            |
| iOS release                          | Apple Sign-In required only if third-party login exists                                                               |
