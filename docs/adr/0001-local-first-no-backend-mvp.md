# 0001 — Local-first, no backend in MVP

Status: Accepted · 2026-09-28

## Context

The first plan used Firebase (Auth + Firestore) with optional Google login and end-to-end encryption. Evaluating what a backend actually adds for a single-user, single-device diary:

- Android Auto Backup already restores app data on a new phone, to the user's own Google account, with no login and no backend. Quota is 25 MB per app; a text diary is ~1 MB/year.
- iOS has the equivalent through iCloud Backup, so a no-account model survives a future iOS release.
- What a backend adds on top: near-real-time backup (Auto Backup runs ~daily), Android → iOS migration, multiple devices at once, a future web version.
- What it costs: auth, E2EE key management, a sync engine, recovery key UX, security rules, a privacy policy and in-app account deletion (Play Store requirement for apps with accounts — verify current policy).

## Decision

MVP has no backend and no account:

- SQLite on device is the only store.
- Android Auto Backup stays enabled.
- Manual export/import (a single JSON file, see [0015](0015-single-json-backup.md)) covers cross-platform moves and on-demand backups.
- Cloud sync is deferred to phase 2 and fully specified in [0002](0002-cloud-sync-e2ee-firebase.md).

The code is sync-ready from day one: UUID v7 ids, `updatedAt` on every row, entry access only through the `features/entries` repository.

## Consequences

- Much smaller MVP. No privacy policy complexity beyond "data stays on your device".
- Up to ~24 h of writing can be lost if the phone dies before the next Auto Backup. Manual export mitigates.
- Users who disable system backup and never export can lose everything with the phone. Accepted.

## Alternatives rejected

- Firebase in MVP: roughly half of the project effort for features that matter only with multiple devices or platforms.
