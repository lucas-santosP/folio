# Folio

A daily diary for Android. Every day is a blank page: open the app, land on today, write.

- Local-first: no account. Data stays on the device (with Android Auto Backup and manual export).
- Optional sharing of one day by link, end-to-end encrypted, read in the browser.
- Open source (GPL-3.0-or-later): anyone can check how data is handled. The app and the viewer link here.
- Native app with a rich-text editor (Tiptap in a WebView) and a minimal set of formats, stored as Tiptap JSON.
- Paper-notebook look, light and dark.

## Status

MVP feature-complete on `main`, built locally as a dev build (not on the Play Store yet).

- **App:** Journal with the rich-text editor and day pager, Days list, delete a day, emotion of the day, Settings (theme, text size, backup save/share/import, shared pages), app icon and splash.
- **Shared links:** live. Firebase project on the Spark plan (Anonymous Auth, Firestore in `southamerica-east1`, rules deployed) and the viewer on Cloudflare Pages at `https://folio-7rv.pages.dev`, deployed from `main` by GitHub Actions.

Next step: EAS Build ([backlog](docs/backlog.md)). Then pt-BR and the daily reminder (GitHub issues).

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

## Firebase (shared links)

Sharing needs a Firebase project ([ADR 0017](docs/adr/0017-shared-day-links.md)). Apps talk to it over REST, so only a **Web** app is registered; no `google-services.json`.

1. Firebase console → add a Web app and copy `apiKey` and `projectId`.
2. Authentication → Sign-in method → enable **Anonymous**.
3. Firestore → create the database in **Native mode**, location `southamerica-east1` (cannot be changed later), production rules.
4. Deploy the rules from `firebase/`. `.firebaserc` points at the real project; the emulator and rules-test scripts pass `--project demo-folio` themselves.

   ```sh
   cd firebase
   bunx firebase login
   bunx firebase deploy --only firestore:rules
   ```

   There is no TTL policy: it needs billing and the project stays on Spark. The app deletes expired share documents itself ([ADR 0017](docs/adr/0017-shared-day-links.md)).

5. Google Cloud console → Credentials: restrict the API key to Identity Toolkit API, Token Service API and Cloud Firestore API. Do not add an HTTP referrer restriction to a key the mobile app also uses.
6. Local values go in `apps/mobile/.env.local` and `apps/web/.env.local` (see each `.env.example`). Restart Metro with `bun run start -- --clear` after changing `EXPO_PUBLIC_*`.

For local work without the real project, run `bun run --filter @folio/firebase emulators` and set the `*_FIREBASE_EMULATOR_HOST` variable in `.env.local`.

## Shared-day viewer deploy (Cloudflare Pages)

`.github/workflows/deploy-web.yml` builds `apps/web` and publishes it with `wrangler pages deploy` on every push to `main` that touches the viewer or `packages/shared`, or manually. Only `main` deploys: the job is skipped on any other ref. Other branches get CI only (lint, typecheck, format, `@folio/shared` tests, web build). The Firestore rules tests are not in CI; run them locally after changing the rules.

Create the Pages project as **Direct Upload**, never connected to Git (a Git-connected project builds a preview for every branch):

```sh
bunx wrangler login
bunx wrangler pages project create <project-name> --production-branch=main
```

Configure in the GitHub repo, Settings → Environments → `production` (set "Deployment branches" to `main` only):

| Kind     | Name                       | Value                                        |
| -------- | -------------------------- | -------------------------------------------- |
| Secret   | `CLOUDFLARE_API_TOKEN`     | API token with "Cloudflare Pages: Edit" only |
| Secret   | `CLOUDFLARE_ACCOUNT_ID`    | Cloudflare account id                        |
| Variable | `CLOUDFLARE_PAGES_PROJECT` | Pages project name                           |
| Secret   | `VITE_FIREBASE_API_KEY`    | Firebase web API key (ends up in the bundle) |
| Variable | `VITE_FIREBASE_PROJECT_ID` | Firebase project id                          |

Security headers and the `/s/*` fallback live in `apps/web/public/_headers` and `_redirects`. Firestore rules are deployed separately (see [Firebase](#firebase-shared-links)).

## License

[GPL-3.0-or-later](LICENSE). Contributions are welcome under the same license; see [CONTRIBUTING.md](CONTRIBUTING.md). Bundled fonts (Newsreader, Instrument Sans) are under the SIL Open Font License 1.1, next to each font file.
