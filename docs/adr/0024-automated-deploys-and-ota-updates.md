# 0024 — Automated deploys and OTA updates

Status: Accepted · 2026-12-13 · Automates the deploys of [0021](0021-staging-and-production.md) and the app builds of [0022](0022-eas-build-and-app-variants.md)/[0023](0023-apk-releases-on-github.md)

## Context

The viewer already deploys from GitHub Actions on `staging` and `main`. App builds were manual, and every app change needed a new APK that users download by hand. Most app changes are JavaScript only and do not need a native build. Not every merge touches the app or the viewer either (docs, Firestore rules, Maestro flows).

## Decision

- **One deploy workflow** (`.github/workflows/deploy.yml`) on pushes to `staging` and `main`. A `changes` job diffs the push (`.github/scripts/detect-changes.sh`) and runs only what is affected:

| Changed                                          | Viewer | App |
| ------------------------------------------------ | ------ | --- |
| `apps/web/**`                                    | yes    | no  |
| `apps/mobile/**` except `.maestro/`              | no     | yes |
| `packages/shared/**`, `bun.lock`, the workflow   | yes    | yes |
| Anything else (docs, `firebase/`, Maestro flows) | no     | no  |

A manual run (or a push with no usable previous commit) deploys both.

- **Viewer:** unchanged (Vite build, `wrangler pages deploy`), see [0021](0021-staging-and-production.md).
- **App:** GitHub Actions starts an EAS Workflow with `eas workflow:run` (`apps/mobile/.eas/workflows/deploy-<staging|production>.yml`) and waits for it. The EAS Workflow decides build or update with Expo's own jobs: `fingerprint` → `get-build` (same fingerprint and profile) → `update` on the channel if a build exists, otherwise `build` a new APK. No build-or-update logic of our own.
- **OTA:** `expo-updates`, `runtimeVersion` policy `fingerprint` (a hash of everything native), channels `staging` and `production` set in the build profiles. Updates are checked on launch (`ON_LOAD`) and applied on the next launch (`fallbackToCacheTimeout: 0`), so startup never waits for the network.
- **Fingerprint inputs:** `APP_VARIANT` changes `app.config.ts`, so the `fingerprint` and `update` jobs set it to the same value as the build profile. Otherwise the hashes would not match and every run would build.
- **Releases:** when the `main` deploy builds a new production APK, the `release` job (`.github/scripts/release.sh`) publishes the GitHub Release `v<version>`, marked latest, ([0023](0023-apk-releases-on-github.md)): it finds the finished production build for the pushed commit, attaches the APK as `folio-<version>.apk`, and writes the notes from the release PR's `## Changelog` section plus the APK and signing certificate SHA-256 (read from the APK with `apksigner`). It publishes directly instead of leaving a draft: the code went through staging and the changelog is reviewed in the release PR, so a draft only added a manual step. If no new APK was built (OTA update or reused build) it does nothing; if the tag already exists it fails and asks for a version bump. An OTA update needs no release.
- **Secrets:** `EXPO_TOKEN` (an Expo robot user token with access to this project only) in the GitHub environments `staging` and `production`.

## Consequences

- JavaScript-only changes reach installed apps without a new APK. A native change (new native dependency, config plugin, SDK upgrade, `app.config.ts`) produces a new APK, which users must install from the release.
- APKs built before `expo-updates` never receive updates. `v0.1.0` must include it.
- The app now contacts Expo on launch to check for updates. Expo receives technical data (IP address, app version, platform), never diary content. The privacy policy says so ([0020](0020-privacy-policy-shared-source.md)); this narrows the "no network unless sharing" stance of [0001](0001-local-first-no-backend-mvp.md).
- EAS Update and EAS Workflows count against the Expo plan quotas; check expo.dev/pricing as usage grows. Update code signing is not set up.
- A bad OTA update can be fixed by publishing another one, or rolled back with `eas update:republish`/channel tools. Updates never cross runtimes, so they cannot break a build with different native code.

## Alternatives rejected

- **Our own build-or-update script in GitHub Actions:** duplicates what Expo's `fingerprint`/`get-build` jobs already do; Expo's `continuous-deploy-fingerprint` action is marked not ready for use.
- **EAS Workflows triggered by GitHub pushes:** needs the Expo GitHub app on the repository and cannot see which workspace changed as precisely; the viewer would still deploy from GitHub Actions.
- **A new APK for every app change:** slow for users and wastes build quota.
