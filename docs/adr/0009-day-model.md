# 0009 — Day model

Status: Accepted · 2026-09-28

## Decision

- One entry per day. Natural key: `date` as local `YYYY-MM-DD`.
- Past days: freely editable, including days left empty.
- Future days: blocked.
- The date is fixed when a page is opened: writing past midnight stays on the day the session started. The next app open lands on the new day.
- The date comes from the device timezone at creation and is never recalculated. Travel does not move entries.
- Earliest reachable day: `min(firstOpenDate - BACKFILL_DAYS, oldestEntryDate)` with `BACKFILL_DAYS = 2`. A new user can write about yesterday and the day before; imported older entries stay reachable.
- Delete: hard delete behind a confirmation modal. Clearing all text also removes the row.

## Consequences

- Date logic is the riskiest pure logic in the app and has no unit tests ([0011](0011-testing-and-builds.md)). Keep all of it in `src/lib/dates.ts`. If bugs appear there, add targeted unit tests for that module only.
