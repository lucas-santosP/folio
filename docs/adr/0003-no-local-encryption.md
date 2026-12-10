# 0003 — No local encryption at rest

Status: Accepted · 2026-09-28

## Context

The goal on the device is only that other apps cannot read the diary. The Android app sandbox already guarantees this: each app runs under its own UID and its internal storage is private. A user with a rooted device is reading their own data.

## Decision

- No SQLCipher, no field-level encryption.
- The database lives in internal app storage only. Never external or shared storage.
- Android Auto Backup stays enabled (see [0001](0001-local-first-no-backend-mvp.md)).

## Consequences

- Plain SQLite: full-text search (FTS5) is trivial when it lands.
- Zero key management in MVP.
- Exported backups are plaintext; the user decides where they go.

## Alternatives rejected

- SQLCipher: protects mostly against rooted devices and forensic extraction, outside the threat model.
- Encrypting only the `content` column: breaks local search without meaningful protection.
