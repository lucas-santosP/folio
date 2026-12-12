# 0018 — Monorepo: mobile app, web viewer, shared package

Status: Proposed · 2026-12-10 · Implemented on branch `share-link`

## Context

Shared links ([0017](0017-shared-day-links.md)) need a web page that understands the same content format, emotion keys and encryption envelope as the app.

## Decision

Bun workspaces in one repository:

```
apps/mobile      Expo app (everything that was at the root)
apps/web         Shared-day viewer: Vite + React + Tailwind v4, static build
packages/shared  @folio/shared: emotion keys, share envelope (encode/decode, version), content node types
firebase/        firestore.rules, firebase.json (emulators, hosting), rules tests
```

- `@folio/shared` is TypeScript source consumed directly (no build step); Metro and Vite both resolve workspace packages.
- Tailwind is allowed in `apps/web` only; the mobile rules (Unistyles, tokens) are unchanged.
- Root scripts fan out: `bun run lint|typecheck|format:check` cover every workspace.
- Per-app docs stay where they are; `CLAUDE.md` gains a short map of the workspaces.

## Consequences

- `android/` is regenerated under `apps/mobile` (CNG); the dev client must be rebuilt from there.
- CI and Maestro paths change to `apps/mobile`.

## Alternatives rejected

- Separate repository for the viewer: the envelope and content types would drift.
- Viewer inside the Expo app as Expo Router web: pulls React Native Web and the whole app into a page that only needs to render one document.
