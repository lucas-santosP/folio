# Folio — Architecture

## Stack

| Concern              | Choice                                                                                                                     | ADR                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Framework            | React Native + Expo (latest stable SDK at setup; SDK 57 as of Sep 2026), New Architecture, dev build (`expo-dev-client`)   | —                                                       |
| Language             | TypeScript, strict                                                                                                         | —                                                       |
| Package manager      | Bun                                                                                                                        | —                                                       |
| Routing              | Expo Router                                                                                                                | [0008](adr/0008-expo-router-feature-first-structure.md) |
| Editor               | `react-native-enriched-markdown` (native, no WebView)                                                                      | [0004](adr/0004-native-editor-enriched-markdown.md)     |
| Content format       | Markdown                                                                                                                   | [0005](adr/0005-markdown-canonical-format.md)           |
| Styling              | Unistyles 3                                                                                                                | [0006](adr/0006-unistyles.md)                           |
| Database             | `expo-sqlite` + Drizzle ORM                                                                                                | [0007](adr/0007-drizzle-expo-sqlite-mmkv.md)            |
| Preferences          | `react-native-mmkv`                                                                                                        | [0007](adr/0007-drizzle-expo-sqlite-mmkv.md)            |
| Global state         | None                                                                                                                       | [0007](adr/0007-drizzle-expo-sqlite-mmkv.md)            |
| Gestures / animation | `react-native-gesture-handler` + `react-native-reanimated`                                                                 | [0010](adr/0010-day-navigation.md)                      |
| i18n                 | `i18next` + `react-i18next` + `expo-localization`                                                                          | [0012](adr/0012-english-default-i18n.md)                |
| E2E tests            | Maestro                                                                                                                    | [0011](adr/0011-testing-and-builds.md)                  |
| Icons                | `lucide-react-native` + `react-native-svg` (stroke 1.6)                                                                    | —                                                       |
| Fonts                | Newsreader (generated optical-size cuts) + Instrument Sans, embedded via `expo-font` plugin — see [fonts](design/fonts.md) | —                                                       |
| Lint / format        | ESLint (flat config, `eslint-config-expo`) + Prettier                                                                      | [0011](adr/0011-testing-and-builds.md)                  |
| Backend              | None in MVP                                                                                                                | [0001](adr/0001-local-first-no-backend-mvp.md)          |

Android `applicationId`: `dev.lucassantosp.folio` (immutable after first Play Store publish).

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
2. **`features/editor` is the only module that imports `react-native-enriched-markdown`.** Everything else sees `markdown: string`. Swapping editor libraries must touch one folder.
3. **Theme values come only from `src/theme`.** No hardcoded colors, font families or sizes in components. The editor receives styles mapped from the same tokens.
4. **Dates are `LocalDate` strings (`YYYY-MM-DD`).** All date math lives in `src/lib/dates.ts`. No `Date` objects cross module boundaries.
5. **No WebView anywhere.**

## Folder structure

```
index.ts               entry: configures Unistyles, then loads expo-router
src/
  app/
    _layout.tsx        providers, splash, DB migrations
    index.tsx          Journal (DayPager, opens on today, accepts ?date=YYYY-MM-DD)
    days.tsx           Days list
    settings.tsx       Settings
  features/
    entries/           repository, useEntry, useEntries, day-model rules
    editor/            enriched-markdown wrapper, toolbar, token → style mapping
    pager/             DayPager (3-page window)
    days-list/         list rows, month headers, range computation
    settings/          settings UI + usePreferences
    backup/            export/import zip, conflict detection
  db/
    schema.ts
    client.ts
    migrations/        generated by drizzle-kit, bundled into the app
  theme/
    tokens.ts          single source of truth: colors (light/dark), typography, spacing, font scale
    unistyles.ts       Unistyles themes/config built from tokens
  i18n/
    index.ts
    locales/en.json
  lib/
    dates.ts           LocalDate type + all date math
    storage.ts         MMKV instance + typed keys
    format.ts          locale-aware date formatting
    uuid.ts            UUID v7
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
  content     text                  -- markdown
  createdAt   integer               -- epoch ms
  updatedAt   integer               -- epoch ms
```

- An entry row exists only when a day has content. A day without a row is an empty day.
- Clearing all text or deleting the day removes the row (hard delete).
- No `deletedAt`: tombstones are a sync-phase-2 concern ([ADR 0002](adr/0002-cloud-sync-e2ee-firebase.md)).

MMKV keys (preferences, read synchronously at boot so the first frame has the right theme):

| Key             | Type                            |
| --------------- | ------------------------------- |
| `theme`         | `'system' \| 'light' \| 'dark'` |
| `fontScale`     | `'s' \| 'm' \| 'l' \| 'xl'`     |
| `firstOpenDate` | `LocalDate`                     |
| `swipeHintSeen` | `boolean`                       |

## Key flows

### Boot

1. `index.ts` reads the MMKV theme preference synchronously and configures Unistyles before any screen module loads.
2. Set `firstOpenDate` if missing.
3. Run Drizzle migrations.
4. Compute `today` once (device timezone) and open Journal on it.

### Writing (autosave)

1. The editor emits markdown changes (component is uncontrolled; read via events/ref).
2. `features/entries` debounces (~800 ms) and upserts by `date`.
3. Forced flush on: app going to background (`AppState`), day change in the pager, screen blur.
4. Empty content → delete the row.
5. Live queries update the Days list automatically.

### Day navigation

- `DayPager` renders a window of 3 pages (previous, current, next) with Gesture Handler + Reanimated. After a completed swipe, the window recenters on the new day.
- The pan gesture is disabled while the editor is focused.
- Bounds: `next` does not exist on today; `previous` does not exist on the earliest reachable day.
- Details and risks: [ADR 0010](adr/0010-day-navigation.md).

### Export / import

- Export: one `YYYY-MM-DD.md` per entry plus `manifest.json` (`{ app: "folio", formatVersion: 1, exportedAt }`), zipped, handed to the Android share sheet / Storage Access Framework.
- Import: parse the zip, validate the manifest and file names, detect dates that already exist. If any conflict exists, ask once: **Overwrite** or **Cancel**. Import runs in a single transaction.

## Security and privacy

- **Local:** no encryption at rest. Relies on the Android app sandbox (per-app UID, private internal storage). The database must stay in internal app storage, never external/shared storage. See [ADR 0003](adr/0003-no-local-encryption.md).
- **Android Auto Backup:** enabled. Backups go to the user's own Google account (end-to-end encrypted with the device screen lock on Android 9+ when a lock is set; behavior can vary by OEM).
- **Exported zips are plain text.** The export flow should say so in one line.
- **Cloud (phase 2):** end-to-end encrypted, the backend only ever sees ciphertext. See [ADR 0002](adr/0002-cloud-sync-e2ee-firebase.md).
- No analytics, no crash reporting SDKs in MVP. Adding any third-party SDK later requires reviewing what data it collects.

## Decision log

See [`adr/`](adr/).
