# 0011 — E2E-only testing, local builds

Status: Accepted · 2026-09-28 · Builds line superseded by [0022](0022-eas-build-and-app-variants.md)

## Decision

- **No unit tests.** E2E with **Maestro** (YAML flows in `.maestro/`), run locally against an emulator or device. Core flows:
  - open → write → reopen: content persisted
  - swipe between days; arrows; future blocked
  - open a day from Days
  - delete a day (with confirmation)
  - export; import with conflict (overwrite / cancel)
- **CI (GitHub Actions):** lint + typecheck on every PR. Maestro stays local (an Android emulator in CI is heavy on the free tier).
- **Builds:** local only for now (`bunx expo run:android`; release through local Gradle or `eas build --local`). EAS Build on the free plan is in the backlog.
- **Signing:** enable Play App Signing on first publish. Back up the upload keystore outside the repo; never commit it.
- **Lint/format:** ESLint flat config (`eslint-config-expo`) + Prettier, with rules mirroring the code style:
  - `curly: ["error", "all"]`
  - `func-style: ["error", "declaration", { allowArrowFunctions: false }]`, callbacks exempt
  - `id-length: ["error", { min: 2, exceptions: ["e"] }]`

## Consequences

- Date logic has no fast feedback loop. See the note in [0009](0009-day-model.md).
