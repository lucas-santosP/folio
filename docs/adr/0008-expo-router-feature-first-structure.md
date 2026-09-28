# 0008 — Expo Router and feature-first structure

Status: Accepted · 2026-09-28

## Decision

- Expo Router, file-based, routes under `src/app/` (SDK 57 convention). Routes: `/` (Journal, optional `?date=YYYY-MM-DD`), `/days`, `/settings`.
- Code organized by feature under `src/features/*`, with shared `db`, `theme`, `i18n` and `lib`.
- Boundaries, enforced in review and with lint import restrictions where possible:
  - UI never imports `src/db`; it goes through `features/entries`.
  - Only `features/editor` imports the editor library.

See [architecture](../architecture.md) for the full tree.

## Alternatives rejected

- Layer-first (`components/`, `hooks/`, `services/`): scatters each feature across the tree and hides the boundaries that matter here.
