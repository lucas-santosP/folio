# Folio

A daily diary for Android. Every day is a blank page: open the app, land on today, write.

- Local-first: no account. Data stays on the device (with Android Auto Backup and manual export).
- Optional sharing of one day by link, end-to-end encrypted, read in the browser.
- Open source (GPL-3.0-or-later): anyone can check how data is handled. The app and the viewer link here.
- Native app with a rich-text editor (Tiptap in a WebView) and a minimal set of formats, stored as Tiptap JSON.
- Paper-notebook look, light and dark.

## Status

MVP feature-complete on `main`. Android builds come from EAS; releases are APKs on [GitHub Releases](https://github.com/lucas-santosP/folio/releases), no store for now ([ADR 0023](docs/adr/0023-apk-releases-on-github.md)).

- **App:** Journal with the rich-text editor and day pager, Days list, delete a day, emotion of the day, Settings (theme, text size, backup save/share/import, shared pages), app icon and splash.
- **Shared links:** live in production (`https://folio-7rv.pages.dev`) and staging (`https://staging.folio-7rv.pages.dev`), each with its own Firebase project on the Spark plan, deployed by GitHub Actions ([Environments](#environments)).

Next step: first production release `v0.1.0` ([Releases](#releases-apk)). Then the daily reminder (GitHub issue).

## Documentation

| Doc                                      | Content                                                       |
| ---------------------------------------- | ------------------------------------------------------------- |
| [Product](docs/product.md)               | Vision, principles, MVP scope, rules                          |
| [Architecture](docs/architecture.md)     | Stack, layers, boundaries, data model, flows                  |
| [ADRs](docs/adr/)                        | Every decision with context and rejected alternatives         |
| [Screen specs](docs/design/screens.md)   | Approved visual design, per screen                            |
| [Fonts](docs/design/fonts.md)            | Font cuts, embedding and regeneration                         |
| [Design brief](docs/design/brief.md)     | Input given to the visual design                              |
| [Spikes](docs/spikes/)                   | Technical validations and their results                       |
| [Backlog](docs/backlog.md)               | Near future and later ideas                                   |
| [Privacy policy](docs/privacy-policy.md) | Where the policy text lives and how to change or translate it |

## Requirements

- Bun 1.3+
- JDK 21 (`JAVA_HOME` pointing to it). Builds the Android app and runs the Firebase emulators (firebase-tools 15 needs 21+)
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

Run from the repository root (they forward to the right workspace):

| Command                           | Does                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `bun run start`                   | Metro for the dev client (`apps/mobile`, interactive)                        |
| `bun run android`                 | Build and install the dev build (`expo run:android`)                         |
| `bun run mobile:prebuild`         | Regenerate `apps/mobile/android` (needed after icon/splash/app.json changes) |
| `bun run web`                     | Shared-day viewer dev server (`apps/web`, Vite)                              |
| `bun run web:build`               | Static build of the viewer                                                   |
| `bun run emulators`               | Firebase Auth + Firestore emulators (Java 21+)                               |
| `bun run e2e`                     | Maestro flows (`apps/mobile/.maestro`)                                       |
| `bun run db:generate`             | Drizzle migrations after `apps/mobile/src/db/schema.ts` edits                |
| `bun run doctor`                  | `expo-doctor`                                                                |
| `bun run lint`                    | Lint every workspace                                                         |
| `bun run typecheck`               | Typecheck every workspace                                                    |
| `bun run test`                    | `bun test` in `packages/shared` and the Firestore rules tests                |
| `bun run format` / `format:check` | Prettier                                                                     |

## E2E (Maestro)

The flows drive the **dev client**, so Metro must be running on port 8081 (`bun run start`) and exactly one emulator/device must be online (`adb devices`; drop stale entries with `adb disconnect`).

- `helpers/launch-fresh.yaml` clears app data, picks the `:8081` server in the dev launcher, dismisses the dev-menu onboarding and turns off the floating Tools button (it overlaps the Settings icon).
- `helpers/relaunch.yaml` restarts the app without clearing data (persistence checks).
- Every flow wipes the app's data on the device. The dev build re-seeds sample pages on an empty database.
- The first launch after a Metro restart bundles from scratch (~2–3 min); the helpers wait up to 3 min.

## Environments

The shared-links backend, the viewer and the app run in two separate environments ([ADR 0021](docs/adr/0021-staging-and-production.md), [ADR 0022](docs/adr/0022-eas-build-and-app-variants.md)):

|                    | Staging                               | Production                    |
| ------------------ | ------------------------------------- | ----------------------------- |
| Git branch         | `staging`                             | `main`                        |
| Firebase project   | separate Spark project                | `folio-b3379` (Spark)         |
| Viewer             | `https://staging.folio-7rv.pages.dev` | `https://folio-7rv.pages.dev` |
| GitHub environment | `staging`                             | `production`                  |
| EAS environment    | `preview` (build profile `staging`)   | `production`                  |
| EAS Update channel | `staging`                             | `production`                  |
| App                | `Folio Staging` (`.staging`)          | `Folio`                       |

Flow: feature branch → PR into `staging` (deploys staging) → PR `staging` → `main` (deploys production). Each merge deploys only what changed: the viewer, the app (OTA update or new APK), both or nothing ([Deploys](#deploys)). Point your local `.env.local` files at staging. Local dev builds are the `Folio Dev` variant (`dev.lucassantosp.folio.dev`).

## Firebase (shared links)

Sharing needs a Firebase project per environment ([ADR 0017](docs/adr/0017-shared-day-links.md)). Apps talk to it over REST, so only a **Web** app is registered; no `google-services.json`. For each project:

1. Firebase console → add a Web app and copy `apiKey` and `projectId`.
2. Authentication → Sign-in method → enable **Anonymous**.
3. Firestore → create the database in **Native mode**, location `southamerica-east1` (cannot be changed later), production rules.
4. Deploy the rules from `firebase/`, staging first. `.firebaserc` defaults to production; the emulator and rules-test scripts pass `--project demo-folio` themselves.

   ```sh
   cd firebase
   bunx firebase login
   bunx firebase deploy --only firestore:rules --project <staging-project-id>
   bunx firebase deploy --only firestore:rules --project folio-b3379
   ```

   There is no TTL policy: it needs billing and the projects stay on Spark. The app deletes expired share documents itself ([ADR 0017](docs/adr/0017-shared-day-links.md)).

5. Google Cloud console → Credentials: restrict the API key to Identity Toolkit API, Token Service API and Cloud Firestore API. Do not add an HTTP referrer restriction to a key the mobile app also uses.

Local values go in `apps/mobile/.env.local` and `apps/web/.env.local` (see each `.env.example`). Every `.env*` file except `.env.example` is gitignored. Worktrees created by Claude Code (`claude --worktree`, subagents with worktree isolation) get the `.env*` files of `apps/mobile` and `apps/web` copied from the main checkout through [`.worktreeinclude`](.worktreeinclude); worktrees created any other way need them copied by hand. Restart Metro with `bun run start -- --clear` after changing `EXPO_PUBLIC_*`. For local work without any project, run `bun run emulators` and set the `*_FIREBASE_EMULATOR_HOST` variable in `.env.local`.

## App builds (EAS)

The EAS project belongs to the personal `policarpo-org` account ([ADR 0022](docs/adr/0022-eas-build-and-app-variants.md)). Profiles live in `apps/mobile/eas.json`; run EAS from `apps/mobile`. Name, application id and scheme per variant come from `apps/mobile/app.config.ts` (`APP_VARIANT`).

| Profile       | Output                  | EAS environment | Variant         | Backend    |
| ------------- | ----------------------- | --------------- | --------------- | ---------- |
| `development` | Dev client (internal)   | `development`   | `Folio Dev`     | staging    |
| `staging`     | APK to install directly | `preview`       | `Folio Staging` | staging    |
| `production`  | APK for GitHub Releases | `production`    | `Folio`         | production |

Configuration comes from EAS environment variables, not from `.env.local` (it is not uploaded). Set them once per environment (`plaintext`: the values ship inside the app anyway):

```sh
cd apps/mobile
bunx eas-cli env:set --environment preview --name EXPO_PUBLIC_FIREBASE_API_KEY --value <staging-api-key> --visibility plaintext
bunx eas-cli env:set --environment preview --name EXPO_PUBLIC_FIREBASE_PROJECT_ID --value <staging-project-id> --visibility plaintext
bunx eas-cli env:set --environment preview --name EXPO_PUBLIC_SHARE_BASE_URL --value https://staging.folio-7rv.pages.dev --visibility plaintext
```

Repeat with `--environment production` and the production values (`folio-b3379`, `https://folio-7rv.pages.dev`), and with `--environment development` (staging values) if you build the dev client on EAS. Check with `bunx eas-cli env:list --environment preview`.

```sh
bunx eas-cli build --profile staging --platform android      # APK, install from the link EAS prints
bunx eas-cli build --profile production --platform android   # APK, version code bumped by EAS
```

The first build of each variant creates its Android keystore on EAS. Back it up with `bunx eas-cli credentials` and keep it outside the repo. The production key is the one a future Play release would use.

## Releases (APK)

Production ships as an APK on GitHub Releases, no store ([ADR 0023](docs/adr/0023-apk-releases-on-github.md)). JavaScript-only changes reach installed apps as OTA updates and need no release; a release is needed when the deploy workflow builds a new production APK ([Deploys](#deploys)).

1. Bump `version` in `apps/mobile/app.json` (semver) in a PR to `staging`.
2. Open the release PR `staging` → `main` with a `## Changelog` section in its description (user-facing changes).
3. On merge, the deploy workflow builds the production APK and the `release` job publishes the release `v<version>` (marked latest): `folio-<version>.apk` attached, notes taken from the release PR's `## Changelog`, plus the APK SHA-256 and the signing certificate SHA-256 ([ADR 0024](docs/adr/0024-automated-deploys-and-ota-updates.md)). The release PR is where the changelog gets reviewed.

Manual fallback (no release created, e.g. the job failed): build with `cd apps/mobile && bunx eas-cli build --profile production --platform android`, download it as `folio-<version>.apk`, get `sha256sum folio-<version>.apk` and the certificate SHA-256 (`apksigner verify --print-certs folio-<version>.apk`), then `gh release create v<version> folio-<version>.apk --target main --title "Folio <version>" --notes-file <notes>`.

Users install it after allowing their browser to install unknown apps, and verify it with `apksigner verify --print-certs folio-<version>.apk` against the published fingerprint.

## Deploys

`.github/workflows/deploy.yml` runs on pushes to `staging` and `main` (or manually) and deploys only what the push changed ([ADR 0024](docs/adr/0024-automated-deploys-and-ota-updates.md)):

| Changed                                          | Viewer | App |
| ------------------------------------------------ | ------ | --- |
| `apps/web/**`                                    | yes    | no  |
| `apps/mobile/**` except `.maestro/`              | no     | yes |
| `packages/shared/**`, `bun.lock`, the workflow   | yes    | yes |
| Anything else (docs, `firebase/`, Maestro flows) | no     | no  |

- **Viewer:** Vite build and `wrangler pages deploy`. `main` deploys production; `staging` deploys the Pages branch alias `staging.<project>.pages.dev`.
- **App:** runs the EAS Workflow `apps/mobile/.eas/workflows/deploy-<staging|production>.yml` and waits for it. It computes the native fingerprint: if a build with that fingerprint exists, it publishes an OTA update to the channel; otherwise it builds a new APK. A new production APK still needs a GitHub Release ([Releases](#releases-apk)). Follow runs on expo.dev (Workflows) or with `eas workflow:runs`.

Any other ref gets CI only (lint, typecheck, format, `@folio/shared` tests, web build). The Firestore rules tests are not in CI; run them locally after changing the rules.

### Viewer hosting (Cloudflare Pages)

Create the Pages project as **Direct Upload**, never connected to Git (a Git-connected project builds a preview for every branch):

```sh
bunx wrangler login
bunx wrangler pages project create <project-name> --production-branch=main
```

Values shared by both environments live at repository level (Settings → Secrets and variables → Actions). Anything that can publish the site or differs per environment lives in the GitHub environments `production` and `staging` (Settings → Environments), each restricted to its branch under "Deployment branches":

| Where              | Kind     | Name                       | Value                                                    |
| ------------------ | -------- | -------------------------- | -------------------------------------------------------- |
| Repository         | Secret   | `CLOUDFLARE_ACCOUNT_ID`    | Cloudflare account id                                    |
| Repository         | Variable | `CLOUDFLARE_PAGES_PROJECT` | Pages project name                                       |
| Environment (each) | Secret   | `CLOUDFLARE_API_TOKEN`     | API token with "Cloudflare Pages: Edit" only             |
| Environment (each) | Secret   | `VITE_FIREBASE_API_KEY`    | Firebase web API key of that environment (in the bundle) |
| Environment (each) | Variable | `VITE_FIREBASE_PROJECT_ID` | Firebase project id of that environment                  |
| Environment (each) | Secret   | `EXPO_TOKEN`               | Expo robot user token with access to this project only   |

The Cloudflare and Expo tokens stay per environment on purpose: repository secrets reach any workflow on any branch, environment secrets only reach jobs on `main` or `staging`.

Security headers and the `/s/*` and `/privacy` rewrites live in `apps/web/public/_headers` and `_redirects`.

## License

[GPL-3.0-or-later](LICENSE). Contributions are welcome under the same license; see [CONTRIBUTING.md](CONTRIBUTING.md). Bundled fonts (Newsreader, Instrument Sans) are under the SIL Open Font License 1.1, next to each font file.
