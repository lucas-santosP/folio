# Architecture Decision Records

One decision per file. Format: Context → Decision → Consequences → Alternatives rejected.

Status values: `Accepted`, `Proposed`, `Superseded by NNNN`.

| #                                                   | Decision                                             | Status                               |
| --------------------------------------------------- | ---------------------------------------------------- | ------------------------------------ |
| [0001](0001-local-first-no-backend-mvp.md)          | Local-first, no backend in MVP                       | Accepted                             |
| [0002](0002-cloud-sync-e2ee-firebase.md)            | Cloud sync with E2EE on Firebase (phase 2)           | Proposed                             |
| [0003](0003-no-local-encryption.md)                 | No local encryption at rest                          | Accepted                             |
| [0004](0004-native-editor-enriched-markdown.md)     | Native editor: react-native-enriched-markdown        | Superseded by 0013                   |
| [0005](0005-markdown-canonical-format.md)           | Markdown as canonical content format                 | Superseded by 0014                   |
| [0006](0006-unistyles.md)                           | Styling with Unistyles 3                             | Accepted                             |
| [0007](0007-drizzle-expo-sqlite-mmkv.md)            | Drizzle + expo-sqlite, MMKV, no global store         | Accepted                             |
| [0008](0008-expo-router-feature-first-structure.md) | Expo Router + feature-first structure                | Accepted                             |
| [0009](0009-day-model.md)                           | Day model                                            | Accepted                             |
| [0010](0010-day-navigation.md)                      | Day navigation: conditional swipe + Days list        | Accepted                             |
| [0011](0011-testing-and-builds.md)                  | E2E-only testing, local builds                       | Accepted (builds superseded by 0022) |
| [0012](0012-english-default-i18n.md)                | English by default, i18n from day one                | Accepted (amended by 0025)           |
| [0013](0013-hybrid-editor-tentap.md)                | Hybrid editor: Tiptap in a WebView via TenTap        | Accepted                             |
| [0014](0014-tiptap-json-content-format.md)          | Tiptap JSON as canonical content format              | Accepted                             |
| [0015](0015-single-json-backup.md)                  | Backup as a single JSON file                         | Accepted                             |
| [0016](0016-emotion-of-the-day-plutchik.md)         | Emotion of the day (Plutchik's 8 primaries)          | Accepted                             |
| [0017](0017-shared-day-links.md)                    | Share a day by link, end-to-end encrypted            | Accepted                             |
| [0018](0018-monorepo.md)                            | Monorepo: mobile, web viewer, shared package         | Accepted                             |
| [0019](0019-optional-google-sign-in.md)             | Optional Google sign-in, guest mode stays            | Deferred                             |
| [0020](0020-privacy-policy-shared-source.md)        | Privacy policy: one translatable source, app and web | Accepted                             |
| [0021](0021-staging-and-production.md)              | Staging and production environments                  | Accepted                             |
| [0022](0022-eas-build-and-app-variants.md)          | EAS Build and app variants                           | Accepted                             |
| [0023](0023-apk-releases-on-github.md)              | Android releases as APKs on GitHub Releases          | Accepted                             |
| [0024](0024-automated-deploys-and-ota-updates.md)   | Automated deploys and OTA updates                    | Accepted                             |
| [0025](0025-pt-br-translation.md)                   | pt-BR translation, device language decides           | Accepted (amended by 0027)           |
| [0026](0026-daily-reminder-local-notification.md)   | Daily reminder as a local notification               | Accepted                             |
| [0027](0027-in-app-language-choice.md)              | In-app language choice                               | Accepted                             |
