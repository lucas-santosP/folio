# Folio — Architecture

## Stack

| Concern              | Choice                                                                                                                     | ADR                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Framework            | React Native + Expo (latest stable SDK at setup; SDK 57 as of Sep 2026), New Architecture, dev build (`expo-dev-client`)   | —                                                                                    |
| Language             | TypeScript, strict                                                                                                         | —                                                                                    |
| Package manager      | Bun                                                                                                                        | —                                                                                    |
| Routing              | Expo Router                                                                                                                | [0008](adr/0008-expo-router-feature-first-structure.md)                              |
| Editor               | Tiptap v3 in a WebView via `@10play/tentap-editor` (only WebView in the app); native read-only preview                     | [0013](adr/0013-hybrid-editor-tentap.md)                                             |
| Content format       | Tiptap JSON (restricted schema, colors as palette keys)                                                                    | [0014](adr/0014-tiptap-json-content-format.md)                                       |
| Styling              | Unistyles 3                                                                                                                | [0006](adr/0006-unistyles.md)                                                        |
| Database             | `expo-sqlite` + Drizzle ORM                                                                                                | [0007](adr/0007-drizzle-expo-sqlite-mmkv.md)                                         |
| Preferences          | `react-native-mmkv`                                                                                                        | [0007](adr/0007-drizzle-expo-sqlite-mmkv.md)                                         |
| Global state         | None                                                                                                                       | [0007](adr/0007-drizzle-expo-sqlite-mmkv.md)                                         |
| Gestures / animation | `react-native-gesture-handler` + `react-native-reanimated`                                                                 | [0010](adr/0010-day-navigation.md)                                                   |
| i18n                 | `i18next` + `react-i18next` + `expo-localization`                                                                          | [0012](adr/0012-english-default-i18n.md), [0025](adr/0025-pt-br-translation.md)      |
| E2E tests            | Maestro                                                                                                                    | [0011](adr/0011-testing-and-builds.md)                                               |
| Icons                | `lucide-react-native` + `react-native-svg` (stroke 1.6)                                                                    | —                                                                                    |
| Fonts                | Newsreader (generated optical-size cuts) + Instrument Sans, embedded via `expo-font` plugin — see [fonts](design/fonts.md) | —                                                                                    |
| Lint / format        | ESLint (flat config, `eslint-config-expo`) + Prettier                                                                      | [0011](adr/0011-testing-and-builds.md)                                               |
| Backend              | None for the diary. Shared links only: Firebase (Spark) over REST + viewer on Cloudflare Pages                             | [0001](adr/0001-local-first-no-backend-mvp.md), [0017](adr/0017-shared-day-links.md) |

OTA updates: `expo-updates` with `runtimeVersion` policy `fingerprint`, channels `staging` and `production`, checked on launch and applied on the next launch ([ADR 0024](adr/0024-automated-deploys-and-ota-updates.md)).

Android `applicationId`: `dev.lucassantosp.folio` for production (never change it: installs only update with the same id and signing key); `.staging` and `.dev` for the other variants, set in `app.config.ts` ([ADR 0022](adr/0022-eas-build-and-app-variants.md)).

## Layers and boundaries

```
┌──────────────────────────────────────────────────────────┐
│ src/app/  (Expo Router screens: thin, compose features)  │
└──────────────┬───────────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────────┐
│ src/features/*                                           │
│   pager ── editor        days-list      settings  backup │
│      │                       │              │        │   │
│      └──────────┬────────────┘              │        │   │
│                 ▼                           │        │   │
│           entries (hooks + repository) ◄────┴────────┘   │
└─────────────────┬────────────────────────────────────────┘
                  │
┌─────────────────▼──────────────┐  ┌──────────────────────┐
│ src/db  (Drizzle + expo-sqlite)│  │ src/lib/storage(MMKV)│
└────────────────────────────────┘  └──────────────────────┘
```

Hard rules:

1. **Screens and features never import `src/db` directly.** All entry access goes through `features/entries` (repository + hooks). This is the seam where cloud sync plugs in later ([ADR 0002](adr/0002-cloud-sync-e2ee-firebase.md)).
2. **`features/editor` is the only module that imports `@10play/tentap-editor` or `react-native-webview`, and the only one that reads the content JSON.** Everything else treats content as an opaque string and uses the editor helpers (`isEmptyContent`, `toPlainText`, `toMarkdown`, `entrySummary`, `ContentPreview`). Swapping editor libraries must touch one folder.
3. **Theme values come only from `src/theme`.** No hardcoded colors, font families or sizes in components. The editor CSS is generated from the same tokens.
4. **Dates are `LocalDate` strings (`YYYY-MM-DD`).** All date math lives in `src/lib/dates.ts`. No `Date` objects cross module boundaries.
5. **One WebView only: the editor.** No other web content, no remote URLs; hardening rules in [ADR 0013](adr/0013-hybrid-editor-tentap.md).

## Folder structure

Monorepo ([ADR 0018](adr/0018-monorepo.md)): the tree below is `apps/mobile/`. Siblings: `apps/web` (shared-day viewer), `packages/shared` (`@folio/shared`), `firebase/` (rules, emulators, rules tests).

```
index.ts               entry: configures Unistyles, then loads expo-router
src/
  app/
    _layout.tsx        providers, splash, DB migrations
    index.tsx          Journal (DayPager, opens on today, accepts ?date=YYYY-MM-DD)
    days.tsx           Days list
    settings.tsx       Settings
  features/
    entries/           repository (sync reads/writes by date), earliest reachable day, first-open date, dev seed
    editor/            TenTap editor, native toolbar, tokens → CSS, content helpers, native preview
    pager/             DayPager (3-page window)
    days-list/         list rows, month headers, range computation
    settings/          preferences (theme, font scale) and the segmented control
    backup/            export/import of the single JSON backup, conflict detection
    emotions/          emotion chip, tag, dot and picker (ADR 0016)
    share/             shared day links: config, anonymous session, shares table, service, sheet, Settings section (ADR 0017)
    reminder/          daily reminder: MMKV preferences, local notification scheduling, Settings section, tap handling (ADR 0026)
  components/          shared UI with no feature logic (ConfirmDialog, BottomSheet)
  db/
    schema.ts
    client.ts
    migrations/        generated by drizzle-kit, bundled into the app
  theme/
    tokens.ts          single source of truth: colors (light/dark), typography, spacing, font scale
    unistyles.ts       Unistyles themes/config built from tokens
  i18n/
    index.ts
    locales/en.json    reference strings
    locales/pt-BR.json same keys, typed against en.json (ADR 0025)
  lib/
    dates.ts           LocalDate type + all date math
    storage.ts         MMKV instance + typed keys
    format.ts          locale-aware date formatting
    uuid.ts            UUID v7 (timestamp + Math.random: ids are unique, not secret; switch to expo-crypto if that ever matters)
assets/fonts/          embedded font files (see docs/design/fonts.md)
scripts/               generate-newsreader.py
.maestro/              E2E flows
docs/
```

## Data model

```ts
entries
  id          text    primary key   -- UUID v7 (time-ordered, sync-friendly)
  date        text    unique        -- LocalDate 'YYYY-MM-DD'
  content       text                -- Tiptap JSON document (ADR 0014)
  formatVersion integer             -- content schema version, starts at 1
  emotion     text    nullable      -- ADR 0016: one of Plutchik's 8 primary emotion keys
  createdAt   integer               -- epoch ms
  updatedAt   integer               -- epoch ms
```

- An entry row exists only when a day has content or an emotion. A day without a row is an empty day. An emotion-only row stores `content = ""`.
- Emotion keys live in `src/lib/emotions.ts` (`EmotionKey`, `emotionPairs`, `toEmotionKey`); unknown values read from the database or a backup become `null`. Writes go through `saveEntryEmotion`.
- Clearing all text removes the row unless an emotion is set; deleting the day removes the row (hard delete).
- No `deletedAt`: tombstones are a sync-phase-2 concern ([ADR 0002](adr/0002-cloud-sync-e2ee-firebase.md)).

MMKV keys (preferences, read synchronously at boot so the first frame has the right theme):

| Key               | Type                            |
| ----------------- | ------------------------------- |
| `theme`           | `'system' \| 'light' \| 'dark'` |
| `fontScale`       | `'s' \| 'm' \| 'l' \| 'xl'`     |
| `firstOpenDate`   | `LocalDate`                     |
| `swipeHintSeen`   | `boolean`                       |
| `devSeeded`       | `boolean` (dev builds only)     |
| `reminderEnabled` | `boolean` (default off)         |
| `reminderTime`    | `'HH:MM'` (default `21:00`)     |

## Key flows

### Boot

1. `index.ts` reads the MMKV theme preference synchronously and configures Unistyles before any screen module loads. `src/theme/unistyles.ts` may import only `src/features/settings/theme-preference.ts`, `src/lib/storage.ts` and `src/theme/tokens.ts`: any module that reaches a `StyleSheet.create` before `StyleSheet.configure` crashes the release build on launch.
2. Set `firstOpenDate` if missing.
3. Run Drizzle migrations.
4. Dev builds only: if `devSeeded` is unset and the database is empty, write sample entries for today and yesterday, then set `devSeeded` (never reseeds).
5. Compute `today` once (device timezone) and open Journal on it.

### Writing (autosave)

1. The editor signals changes; content is read from the bridge (`getJSON`) on debounce, not on every keystroke, and normalized (`normalizeContent`).
2. The editor hook debounces (~800 ms); `features/entries` upserts by `date` and skips the write when the content is unchanged.
3. Forced flush on: app going to background (`AppState`), day change in the pager (the day only changes after the flush) and opening Days (Days reads entries once on mount, so the Journal flushes before pushing it).
4. Empty content (`isEmptyContent`) → delete the row.
5. Days builds its list once per visit (`buildDaysList`): every day from today back to the earliest reachable day, month headers as sticky items, and a title/preview per written day from `entrySummary` (first heading, else first line; preview is the remaining plain text). Tapping a row asks the Journal (still mounted under Days) to switch day through `showDayInJournal`, waits two frames and then goes back, so the old day never shows. No flush runs on that path: the Journal flushed when Days opened, and its WebView is paused while covered. If no Journal is mounted, Days falls back to `router.dismissTo('/?date=')`, which the Journal validates and applies through the normal flush path. Every flush is capped at 500 ms so a paused editor can never block a day change.

### Deleting a day

1. The trash button shows only when the open day has content (the current page uses the last saved content; neighbours read the database).
2. Confirming calls `deleteEntry(date)` and remounts the live page with a new key, so the editor reopens empty and no pending debounce from the old editor can write the row back.

### Day navigation

- `DayPager` renders a window of 3 pages (previous, current, next) with Gesture Handler + Reanimated. After a completed swipe, the window recenters on the new day.
- The pan gesture is disabled while the editor is focused.
- Bounds: `next` does not exist on today; `previous` does not exist on the earliest reachable day.
- Details and risks: [ADR 0010](adr/0010-day-navigation.md).

### Export / import

- Export: one file, `folio-backup-YYYY-MM-DD.json` (format in [ADR 0015](adr/0015-single-json-backup.md)). **Save to device** writes it into a folder the user picks (SAF; Android adds " (1)" on a name clash). Android 11+ refuses the root of Download and of internal storage, so the caption suggests a subfolder such as `Download/Folio`. The last folder's URI is kept in MMKV (`backupFolder`) and passed as the picker's initial location. **Share backup** writes it to `cache/backup/` (cleared before each export) and hands it to the share sheet.
- Import: pick the file (copied to cache, deleted after reading), parse and validate the envelope, dates and duplicates, normalize every document, detect dates that already have content. If any conflict exists, ask once: **Overwrite** or **Cancel**. Import runs in a single transaction, then signals the Journal to reload its pages.

### Sharing a day ([ADR 0017](adr/0017-shared-day-links.md))

- Hidden unless `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_PROJECT_ID` and `EXPO_PUBLIC_SHARE_BASE_URL` are set (`apps/mobile/.env.example`). `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` points everything at the local emulators.
- **Create:** flush the page → read the day (content, emotion, `updatedAt`) → random key, iv and share id from `expo-crypto` → AES-256-GCM via `@folio/shared` → anonymous session (sign up once, refresh token kept in MMKV `shareSession`) → Firestore `:commit` with server timestamps → row in the local `shares` table → link `BASE/s/<id>#<key>`.
- **Update:** same key, new iv, same document. The sheet offers it when the entry's `updatedAt` differs from the one recorded at share time.
- **Expiry:** 7 days from creation, enforced by the rules; never extended by updates. Expired links are hidden; on Journal mount and in Settings the app deletes their local rows and their Firestore documents. There is no Firestore TTL policy (it needs billing; the project stays on Spark).
- **Stop:** delete the document (a document already gone counts as success), then the local row. Deleting a day also stops its share, best effort; failures leave the row listed in Settings → Shared pages.
- All Firebase traffic is REST through `@folio/shared` (no Firebase SDK in the app). The web viewer uses the same package.

### Daily reminder ([ADR 0026](adr/0026-daily-reminder-local-notification.md))

- **On:** create the `daily-reminder` channel → ask `POST_NOTIFICATIONS` if not granted → schedule one `DAILY` local notification (identifier `daily-reminder`) at `reminderTime` → set `reminderEnabled`. Refused permission leaves it off and shows how to allow it.
- **Time change:** cancel and schedule again. **Off:** cancel.
- **Launch:** when `reminderEnabled` is set, reschedule (refreshes the text language); if permission is gone, turn the preference off.
- **Tap:** the Journal listens for notification responses with `data.kind = "daily-reminder"` and opens `/?date=<today>`; a cold start already lands on today, so the launch response is only cleared.
- Reboot: `expo-notifications` restores scheduled notifications through its `BOOT_COMPLETED` receiver.

## Security and privacy

- **Local:** no encryption at rest. Relies on the Android app sandbox (per-app UID, private internal storage). The database must stay in internal app storage, never external/shared storage. See [ADR 0003](adr/0003-no-local-encryption.md).
- **Android Auto Backup:** enabled. Backups go to the user's own Google account (end-to-end encrypted with the device screen lock on Android 9+ when a lock is set; behavior can vary by OEM).
- **Exported backups are plain text.** The export flow says so in one line.
- **Shared links:** encrypted on the device; the key travels only in the URL fragment, which browsers do not send to servers. Firestore holds `{ownerUid, v, iv, ciphertext, timestamps}`; rules allow public `get` by id, no `list`, and owner-only writes. Anyone holding the full link can read the page until it is revoked.
- **Cloud (phase 2):** end-to-end encrypted, the backend only ever sees ciphertext. See [ADR 0002](adr/0002-cloud-sync-e2ee-firebase.md).
- No analytics, no crash reporting SDKs in MVP. Adding any third-party SDK later requires reviewing what data it collects.

## Decision log

See [`adr/`](adr/).
