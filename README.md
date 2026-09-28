# Folio

A daily diary for Android. Every day is a blank page: open the app, land on today, write.

- Local-first: no account, no backend. Data stays on the device (with Android Auto Backup and manual export).
- Native rich-text editor with a minimal set of formats, stored as Markdown.
- Paper-notebook look, light and dark.

## Status

Pre-implementation. Product, architecture, decisions and visual design are documented; the Expo project is not scaffolded yet.

Next steps:

1. Scaffold the Expo project.
2. Spike: editor + day pager + paper grain on a real Android device ([ADR 0004](docs/adr/0004-native-editor-enriched-markdown.md), [ADR 0010](docs/adr/0010-day-navigation.md)).

## Documentation

| Doc | Content |
|---|---|
| [Product](docs/product.md) | Vision, principles, MVP scope, rules |
| [Architecture](docs/architecture.md) | Stack, layers, boundaries, data model, flows |
| [ADRs](docs/adr/) | Every decision with context and rejected alternatives |
| [Screen specs](docs/design/screens.md) | Approved visual design, per screen |
| [Design brief](docs/design/brief.md) | Input given to the visual design |
| [Backlog](docs/backlog.md) | Near future and later ideas |

## Requirements (once scaffolded)

- Bun
- Android Studio with an emulator, or an Android device with USB debugging
- JDK compatible with the Expo SDK in use

Expo Go is not supported: the app uses native modules and requires a development build.

## Scripts

To be defined at scaffold time. Expected:

| Command | Does |
|---|---|
| `bun install` | Install dependencies |
| `bunx expo run:android` | Build and run the dev build |
| `bun run lint` | ESLint |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run format` | Prettier |
| `bun run db:generate` | Generate Drizzle migrations |
| `maestro test .maestro` | E2E flows |
