# 0002 — Cloud sync with end-to-end encryption on Firebase (phase 2)

Status: Proposed · 2026-09-28

Not part of the MVP ([0001](0001-local-first-no-backend-mvp.md)). Recorded so phase 2 starts from decisions already made.

## Context

Requirement: once a user opts into cloud sync, **nobody but the user can read their entries** — not the project owner, not Google, not someone who leaks the database.

- Firestore Security Rules alone do not satisfy this: the project admin can read everything in the console.
- Deriving a key from email or Firebase UID does not satisfy it either: both are known to the admin, so anyone with backend access can derive the same key.

## Decision

- **Backend:** Firebase, Spark (free) plan. Auth + Firestore. Region `southamerica-east1`. No custom server code.
- **Login:** optional, Google Sign-In only (Android-first). Logging in means consenting to sync.
- **Source of truth:** local SQLite stays the only store the UI reads and writes, logged in or not. A sync engine pushes/pulls encrypted blobs to/from Firestore.
- **Encryption:**
  - A random 256-bit data key (DEK) is generated on the device when sync is activated and stored in `expo-secure-store` (Android Keystore).
  - Each entry is encrypted with the DEK (AES-256-GCM) before upload. Firestore only holds ciphertext.
  - The DEK is wrapped by a **recovery key**: a random 256-bit code shown once in `XXXX-XXXX-…` form. Only the wrapped DEK is uploaded.
  - The user must confirm they saved the recovery key before sync turns on.
  - New device: sign in → paste the recovery key → DEK unwrapped → stored in SecureStore.
  - Login or account changes never affect the key.
  - Losing the recovery key means losing cloud data, irreversibly. The UI must say so plainly.
  - Crypto primitives come from an audited library (`react-native-quick-crypto` or `@noble/ciphers` + `@noble/hashes`; confirm maintenance at the time). No home-made crypto.
- **Conflicts:** last-write-wins per entry by `updatedAt`.
- **Deletes:** the MVP hard-deletes rows. Sync needs tombstones (or a deletions log) to propagate deletes across devices. Add them in this phase.
- **Firestore rules:** each user can only read/write documents under their own UID. Defense in depth; confidentiality comes from encryption.
- **Write budget:** sync on debounce, app background and app open, never on every keystroke. Spark quotas are limited (check current values).

## Consequences

- No server-side search. Search stays local.
- Metadata remains visible to the backend: document count, sizes, timestamps, and dates if dates are used as document ids. Use opaque ids to hide dates.
- Requires a privacy policy and in-app account deletion before release.
- Firebase is a Google SaaS: review data processing terms before publishing. With E2EE the stored content is ciphertext only.

## Alternatives rejected

- Key from email/UID: not secret, no protection against backend access.
- Key from login password: breaks with Google Sign-In (no password), and a password reset destroys access.
- Device-only key: new phone means data lost, defeating cloud backup.
- Server-held recoverable key: the owner could read diaries.
- Diary passphrase: rejected in favor of recovery key only (stronger than a weak human passphrase; nothing to remember, only to store).
- Passkey PRF derivation: attractive but RN support is immature. Backlog spike.
- Two storage modes (SQLite logged out, Firestore offline cache logged in): two repository implementations and a complex migration.
