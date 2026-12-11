# 0019 — Optional Google sign-in, guest mode stays

Status: Deferred · 2026-12-11 · Not implemented. Shared links work without it (anonymous session, [0017](0017-shared-day-links.md)).

Refines the login part of [0002](0002-cloud-sync-e2ee-firebase.md).

## Context

The user wants Google sign-in, but the app must stay usable without any account. Sign-in matters only for cloud sync ([0002](0002-cloud-sync-e2ee-firebase.md)) and for keeping shared links ([0017](0017-shared-day-links.md)) across reinstalls.

## Decision

- **Guest is the default.** The app never asks for an account to write, read, back up or share.
- **Where:** Settings → Account → "Sign in with Google". Explains that signing in turns on encrypted cloud sync and shows the recovery-key step of [0002](0002-cloud-sync-e2ee-firebase.md).
- **How:** `@react-native-google-signin/google-signin` (Credential Manager on Android) → Google ID token → Firebase Auth `signInWithCredential`. If an anonymous user exists (created by sharing), link the credential to it (`linkWithCredential`) so shares keep their owner.
- **Sign out:** stops sync; local data stays. **Delete account:** in-app, deletes cloud data and the Firebase user (Play Store requirement for apps with accounts; verify current policy).

## Consequences

- Native module + Google Cloud OAuth client with the app's SHA-1 fingerprints (debug and release) + `google-services.json`. None of this can be created without the project owner.
- Privacy policy and data safety form must mention the account and sync.

## Alternatives rejected

- Firebase UI / web redirect in a browser: worse UX on Android, no Credential Manager.
- Email/password: one more secret, password resets, no benefit over Google for an Android-first app.
- Mandatory account: contradicts the local-first promise.
