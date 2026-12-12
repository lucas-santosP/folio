# Folio — Design brief

Input given to Claude Design. **Status: done.** The approved result lives in [`screens.md`](screens.md) and [`src/theme/tokens.ts`](../../src/theme/tokens.ts); the canvas is linked from `screens.md`.

## Product in one line

A daily diary for Android: every day is a blank paper page. Open the app, land on today, write.

## Visual direction

**Paper notebook.** Warm cream paper, serif body text, quiet and analog. It should feel like a physical diary, not a productivity tool.

- Diary text: serif (candidates: Literata, Lora, Source Serif — explore).
- Interface chrome (header, lists, settings): may pair a sans with the serif, or stay all-serif — explore.
- Color: paper tones + ink tones. The only strong color in content is the yellow highlighter.
- **Dark mode is essential** (diaries are written at night): explore "paper at night" — warm dark sepia vs warm graphite.
- Platform: Android phone, portrait. Respect Android system bars and gesture navigation.

Deliver **2–3 visual variations** inside this direction, each with light and dark.

## Screens and states

### 1. Journal (main screen)

A single day's page. Opens on today.

- **Header:** date (e.g. "Monday, September 28"), `‹` previous day, `›` next day (disabled on today), access to Settings, access to delete the day. Tapping the date opens Days.
- **Page:** full-screen editor on paper.
- States to design:
  1. Today, empty — placeholder "How was your day?", cursor ready.
  2. Today, with text — showing every format (see Editor).
  3. Past day, empty — placeholder "Nothing written on this day".
  4. Editing — keyboard open, formatting toolbar docked above the keyboard.
  5. Swipe in progress — the page sliding to the previous day (explore the paper-turn feel).
  6. First-use swipe hint — one-time, subtle.
  7. Delete confirmation modal — "Delete this day?" with destructive confirm and cancel.

### 2. Days

Vertical list, newest first, from today backwards.

- Sticky month headers ("September 2026").
- Written day: date + 1–2 line preview.
- Empty day: compact, muted row.
- Today visually marked.
- Tap opens that day in Journal.
- Should stay calm with long runs of empty days.

### 3. Settings

- Theme: System / Light / Dark
- Font size: S / M / L / XL (show a live preview of diary text)
- Export diary
- Import backup
- About / version

### 4. Dialogs

- Import conflict: "N days already have entries. Overwrite them?" → Overwrite / Cancel.
- Export: short note that the exported file is not encrypted.

## Editor

Formatting toolbar (above keyboard only while editing):

- Bold, Italic
- Text level: Title / Subtitle / Body
- Bulleted list, Numbered list
- Highlight (single yellow marker)

That is the complete set. Design all of them in the "today with text" state.

## Hard constraints

- No text colors, no checklists, no quotes, no underline/strikethrough, no media, no word count, no search (yet).
- No future days anywhere: `›` disabled on today; Days list starts at today.
- No save button, no "saved" indicator (autosave is silent).
- No onboarding screens, no account, no login.
- Horizontal swipe only when not editing; arrows always available.
- Every color must be a named token with light and dark values (the app maps tokens, never hex, into the editor).
- Global font size scales the diary text; layouts must survive XL.
- Accessibility: WCAG AA contrast in both themes, including highlight in dark mode; 48dp minimum touch targets.

## Deliverables expected back

1. The chosen variation's screens and states above, light and dark.
2. Tokens: color palette (named, light + dark), type scale (Title, Subtitle, Body, UI labels, per font-size step), spacing, radii.
3. Toolbar and header component specs.
4. Motion notes: page swipe, toolbar appearance, modal.
