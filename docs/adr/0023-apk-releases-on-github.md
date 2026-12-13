# 0023 — Android releases as APKs on GitHub Releases

Status: Accepted · 2026-12-13 · Changes the `production` output of [0022](0022-eas-build-and-app-variants.md) from AAB to APK · Builds and OTA updates automated by [0024](0024-automated-deploys-and-ota-updates.md)

## Context

Publishing on Google Play requires a one-time developer registration fee. The project does not pay it for now. The app still needs a way to reach users that is signed, versioned and verifiable, and that does not close the door on Play later.

## Decision

- **Distribution:** the production app ships as an APK attached to a GitHub Release of `lucas-santosP/folio`. No store for now.
- **Build:** the EAS `production` profile builds an APK (`android.buildType: "apk"`), still with `autoIncrement` and `appVersionSource: "remote"` (EAS owns `versionCode`). `eas submit` is not configured.
- **Version:** `version` in `apps/mobile/app.json` (semver) is bumped in the PR that prepares a release. The release tag is `v<version>`, created on `main`.
- **Verification:** each release lists the APK SHA-256 and the signing certificate SHA-256 fingerprint, so anyone can check the file with `apksigner verify --print-certs`.
- **Process:** CI publishes the release when it builds a new production APK ([0024](0024-automated-deploys-and-ota-updates.md)); the changelog is reviewed in the release PR. The manual steps in the README stay as a fallback.
- **Signing key:** the production keystore stays on EAS with an offline backup. It is the same key a future Play release would use.

## Consequences

- Users enable installing from unknown sources and update by downloading the next APK. No automatic updates and little discoverability.
- Play-only requirements (Data safety form, listing, content rating) are deferred. The privacy policy and its public URL already exist ([0020](0020-privacy-policy-shared-source.md)).
- Moving to Play later: Play App Signing can take an existing app signing key, which would let APK installs update from Play without reinstalling. Verify the current Play Console flow before relying on it, and keep the production keystore backup.
- The application id `dev.lucassantosp.folio` must not change: a different id or key means a separate app that cannot update the installed one.
