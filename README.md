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
