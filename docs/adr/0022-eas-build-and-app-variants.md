# 0022 — EAS Build and app variants

Status: Accepted · 2026-12-12 · Supersedes the "Builds" line of [0011](0011-testing-and-builds.md); extends [0021](0021-staging-and-production.md) to the app · `production` output changed to APK by [0023](0023-apk-releases-on-github.md)

## Context

Builds were local only. The Play Store release needs signed, versioned builds that do not depend on one machine, and the app must follow the staging/production split of [0021](0021-staging-and-production.md) without a staging build replacing the production app on the same phone.

## Decision

- **App variants** from `apps/mobile/app.config.ts`, driven by `APP_VARIANT`:

  | Variant                 | Name            | Application id                   | Scheme          | Backend    |
  | ----------------------- | --------------- | -------------------------------- | --------------- | ---------- |
  | `development` (default) | `Folio Dev`     | `dev.lucassantosp.folio.dev`     | `folio-dev`     | staging    |
  | `staging`               | `Folio Staging` | `dev.lucassantosp.folio.staging` | `folio-staging` | staging    |
  | `production`            | `Folio`         | `dev.lucassantosp.folio`         | `folio`         | production |

  All three install side by side with separate data. Local builds are always `development`. Name, id and scheme live only in `app.config.ts`; `app.json` keeps the rest.

- **EAS Build** (free plan; project owned by the personal `policarpo-org` account, never a company account), profiles in `apps/mobile/eas.json`:
  - `development`: dev client, internal distribution, EAS environment `development`.
  - `staging`: APK, internal distribution, EAS environment `preview`.
  - `production`: AAB for the Play Store, EAS environment `production`, `autoIncrement` with `appVersionSource: "remote"` (EAS owns `versionCode`).
- **Configuration values** (`EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, `EXPO_PUBLIC_SHARE_BASE_URL`) live in EAS environment variables: `development` and `preview` get the staging values, `production` the production ones. Visibility `plaintext` or `sensitive` (they ship inside the app anyway, never `secret`). `.env.local` is for local runs only and is not uploaded.
- **Signing:** EAS generates and stores one Android keystore per application id. Download a backup (`eas credentials`) and keep it outside the repo. Play App Signing on first publish stays as in [0011](0011-testing-and-builds.md).
- Local builds (`bun run android`, `eas build --local`) remain available.

## Consequences

- The dev client's application id changed to `dev.lucassantosp.folio.dev`: regenerate and reinstall it once (`bun run mobile:prebuild`, `bun run android`). Maestro flows target the new id.
- Free-plan EAS builds queue behind paid ones and have a monthly limit; local builds are the fallback.
- iOS is out of scope; the variants already set `ios.bundleIdentifier` for later.

## Alternatives rejected

- One application id for all builds: a staging APK would replace the installed production app and its data.
- Profile-specific values in `eas.json` `env`: they would be committed and duplicated; EAS environments keep them per environment and out of the repo.
