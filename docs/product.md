# Folio — Product

## Vision

Folio is a daily diary for Android. Every day is a blank page. Open the app, you land on today, and you write. Nothing else stands in the way.

## Principles

1. **Zero friction.** The app opens on today's page, ready to type. No onboarding, no account, no save button.
2. **One day, one page.** The day is the unit of everything.
3. **Private by default.** Data lives on the device. No account is required, ever.
4. **Paper, not software.** The visual language is a paper notebook: warm, quiet, serif text.
5. **Few features, done well.** Anything that does not serve "write about today" is out.

## Target

- Platform: Android first. iOS possible later (no architectural blocker).
- Language: English UI, Brazilian Portuguese when the device language is Portuguese ([ADR 0025](adr/0025-pt-br-translation.md)). Settings can override it with English or Português ([ADR 0027](adr/0027-in-app-language-choice.md)).

## Core rules (day model)

| Rule                         | Decision                                                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Entries per day              | Exactly one page per day                                                                                                                 |
| Editing past days            | Free, forever                                                                                                                            |
| Writing on an empty past day | Allowed                                                                                                                                  |
| Future days                  | Blocked                                                                                                                                  |
| Day rollover                 | The date is fixed when the page is opened. A session started on Sep 27 stays on Sep 27 after midnight; the next app open lands on Sep 28 |
| Timezone                     | Date comes from the device timezone at creation, stored as a local `YYYY-MM-DD` string, never recalculated                               |
| Earliest reachable day       | `min(firstOpenDate - BACKFILL_DAYS, oldestEntryDate)`, with `BACKFILL_DAYS = 2`                                                          |
| Delete                       | Hard delete of a day's entry, behind a confirmation modal                                                                                |

## MVP scope

### Screens

1. **Journal** — the page of a day. Opens on today.
2. **Days** — vertical list of all days, newest first.
3. **Settings**.

### Navigation

- **Horizontal swipe** on the Journal switches days (left = older, right = newer, locked at today).
- Swipe is **enabled only when the editor is not focused** (keyboard closed). While editing, horizontal gestures belong to the text.
- **‹ › arrows** in the header always work. `›` is disabled on today.
- **Tapping the date** in the header opens the **Days** list.
- A one-time hint teaches the swipe on first use.

### Days list

- Shows **every day**, continuous, from today back to the earliest reachable day.
- Days with content show a 1–2 line preview. Empty days show a compact muted row.
- Sticky month headers (e.g. "September 2026").
- Tap a day to open it on the Journal.

### Editor

Formatting available:

- **Bold**, _italic_
- Text levels: **Title**, **Subtitle**, **Body** (semantic, no free font sizes)
- Bulleted list, numbered list
- **Highlight** — single classic yellow marker
- **Text color** — a short palette (3–5 colors), each with light and dark values

Behavior:

- Autosave, silent, no indicator. Debounced (~800 ms) plus on app background and on day change.
- No custom undo/redo beyond what the editor provides natively.
- Empty past day placeholder: "Nothing written on this day". Today placeholder: "How was your day?".

### Emotion of the day

- Each day can record **one emotion**: the one that stood out most. Optional, changeable, clearable.
- The choices are **Plutchik's 8 primary emotions**: Joy, Trust, Fear, Surprise, Sadness, Disgust, Anger, Anticipation ([ADR 0016](adr/0016-emotion-of-the-day-plutchik.md)).
- A day with only an emotion (no text) still counts as a recorded day.
- The Days list shows each day's emotion as a small marker.
- Not a mood tracker: no scores, charts or judgments in MVP.
- Visual design (picker placement, marker style, colors) is pending a design round.

### Settings

- Theme: System / Light / Dark
- Global font size: S / M / L / XL
- Export diary: save the backup to a folder on the device, or share it to another app (a single JSON file, lossless, used by import; see ADR 0015)
- Import backup — if any date already exists, ask once: **Overwrite** or **Cancel** (no merging)
- Shared pages: every shared day, with "Stop sharing"
- Privacy policy, readable offline (also on the web at `/privacy`)
- About / version

### Share a day

- Optional. From the Journal, share one day as a private web link ([ADR 0017](adr/0017-shared-day-links.md)).
- The page is encrypted on the phone; the key travels only in the link. The server cannot read it.
- The link shows the day as it was when shared; "Update shared page" refreshes it.
- Every link expires after 7 days. "Stop sharing" ends it at once.
- No account: the app uses an anonymous session the first time the user shares.

### Backup

- Android Auto Backup stays enabled: free restore on a new phone for users without any account.
- Manual export/import covers cross-platform moves and on-demand backups.

## Explicitly out of scope — forever

- Media of any kind: images, audio, video.
- Checklists, quotes/blockquotes, underline, strikethrough.
- Reminders-as-tasks or future planning. Folio is about what already happened.

## Out of MVP — see [backlog](backlog.md)

Search, daily reminder, cloud sync (E2EE), EAS Build, statistics, biometric lock.
