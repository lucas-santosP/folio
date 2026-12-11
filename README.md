# Folio

A daily diary for Android. Every day is a blank page: open the app, land on today, write.

- Local-first: no account, no backend. Data stays on the device (with Android Auto Backup and manual export).
- Native app with a rich-text editor (Tiptap in a WebView) and a minimal set of formats, stored as Tiptap JSON.
- Paper-notebook look, light and dark.

## Status

Scaffolded. Product, architecture, decisions and visual design are documented; the app shell (routes, theme, fonts, i18n, database, preferences) is in place. No features yet.

Next step: [spike 0002](docs/spikes/0002-tentap-editor.md) — TenTap editor + native preview + day pager on the Android emulator ([ADR 0013](docs/adr/0013-hybrid-editor-tentap.md), [ADR 0014](docs/adr/0014-tiptap-json-content-format.md), [ADR 0010](docs/adr/0010-day-navigation.md)).

## Documentation

| Doc                                    | Content                                               |
| -------------------------------------- | ----------------------------------------------------- |
| [Product](docs/product.md)             | Vision, principles, MVP scope, rules                  |
| [Architecture](docs/architecture.md)   | Stack, layers, boundaries, data model, flows          |
| [ADRs](docs/adr/)                      | Every decision with context and rejected alternatives |
| [Screen specs](docs/design/screens.md) | Approved visual design, per screen                    |
| [Fonts](docs/design/fonts.md)          | Font cuts, embedding and regeneration                 |
| [Design brief](docs/design/brief.md)   | Input given to the visual design                      |
| [Spikes](docs/spikes/)                 | Technical validations and their results               |
| [Backlog](docs/backlog.md)             | Near future and later ideas                           |

## Requirements

- Bun 1.3+
- JDK 17 (`JAVA_HOME` pointing to it)
- Android Studio with the Android SDK (`ANDROID_HOME` set), plus an emulator or a device with USB debugging
- Maestro CLI for E2E flows

Expo Go is not supported: the app uses native modules and requires a development build.

## Getting started

```sh
bun install
cd apps/mobile
bun run android   # builds the dev client and installs it on the emulator/device
bun run start     # afterwards, just start Metro for the installed dev client
```

## Scripts

| Command                | Does                                             |
| ---------------------- | ------------------------------------------------ |
| `bun run android`      | Build and run the dev build (`expo run:android`) |
| `bun run start`        | Start Metro for the dev client                   |
| `bun run lint`         | ESLint (`expo lint`)                             |
| `bun run typecheck`    | `tsc --noEmit`                                   |
| `bun run format`       | Prettier write                                   |
| `bun run format:check` | Prettier check (CI)                              |
| `bun run db:generate`  | Generate Drizzle migrations after schema edits   |
| `bun run e2e`          | Maestro flows in `.maestro/`                     |
| `bun run doctor`       | `expo-doctor`                                    |

Always add dependencies with `bunx expo install <package>` so versions match the Expo SDK.

## E2E (Maestro)

The flows drive the **dev client**, so Metro must be running on port 8081 (`bun run start`) and exactly one emulator/device must be online (`adb devices`; drop stale entries with `adb disconnect`).

- `helpers/launch-fresh.yaml` clears app data, picks the `:8081` server in the dev launcher, dismisses the dev-menu onboarding and turns off the floating Tools button (it overlaps the Settings icon).
- `helpers/relaunch.yaml` restarts the app without clearing data (persistence checks).
- Every flow wipes the app's data on the device. The dev build re-seeds sample pages on an empty database.
- The first launch after a Metro restart bundles from scratch (~2–3 min); the helpers wait up to 3 min.

## Shared-day viewer deploy (Cloudflare Pages)

`.github/workflows/deploy-web.yml` builds `apps/web` and publishes it with `wrangler pages deploy` on every push to `main` that touches the viewer or `packages/shared` (or manually). Configure in the GitHub repo (environment `production`):

| Kind     | Name                       | Value                                        |
| -------- | -------------------------- | -------------------------------------------- |
| Secret   | `CLOUDFLARE_API_TOKEN`     | API token with "Cloudflare Pages: Edit" only |
| Secret   | `CLOUDFLARE_ACCOUNT_ID`    | Cloudflare account id                        |
| Variable | `CLOUDFLARE_PAGES_PROJECT` | Pages project name                           |
| Variable | `VITE_FIREBASE_API_KEY`    | Firebase web API key (public by design)      |
| Variable | `VITE_FIREBASE_PROJECT_ID` | Firebase project id                          |

Security headers and the `/s/*` fallback live in `apps/web/public/_headers` and `_redirects`. Firestore rules and the TTL policy are deployed separately with `firebase deploy --only firestore` from `firebase/`.
