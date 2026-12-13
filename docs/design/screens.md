# Folio — Screen specs

Approved design: [Folio — Diary Design canvas](https://claude.ai/artifact/L8NPmm9xDGwLj9RfmurR6W) (page **Folio**; discarded options live on page **Explorations**). The canvas is an HTML prototype at 390×844; this document and [`src/theme/tokens.ts`](../../src/theme/tokens.ts) are the source of truth for implementation.

## Visual language

- **Direction:** "Letterpress" — editorial paper, warm neutrals, one ink-blue accent.
- **Typefaces:** Newsreader (serif, diary text and display) + Instrument Sans (UI labels, subtitles, buttons).
- **Paper texture:** fine **paper grain** on the Journal screen only. Days and Settings use flat paper.
- **Ribbon bookmark:** the notebook signature. Marks **today** only.
- **Highlight:** classic yellow marker, dark text on it in both themes.
- **Text colors:** short palette, **design pending** (see Toolbar).
- **Themes:** light and dark, same structure; every color is a token (see `tokens.ts`).

## Journal

Layout top to bottom (safe-area top inset first):

1. **Top row** (min height 44): relative label on the left (`TODAY` in accent, or `YESTERDAY` / `3 DAYS AGO` in muted), icon buttons on the right: **Delete** (trash, only when the day has content) and **Settings**.
2. **Date row:** a single button opening **Days**, containing the day number (display, 84) and a column with weekday (serif italic 20) over month + year (sans 14, muted). On the right, `‹` and `›` icon buttons (44×44). `›` disabled (25% opacity) on today.
3. **Rule:** 1 px, `rule` color, 16 below the date row.
4. **Page:** the editor. Padding 22 top, 24 left, 28 right. Body line height 1.6. Block gap 14.
5. **Toolbar** (only while editing, docked above the keyboard): floating, 10 inset from screen edges, radius 14, shadow. Buttons 40×44, radius 10, order: Bold, Italic, H1 (Title), H2 (Subtitle), bulleted list, numbered list, highlight, text color (**design pending**: palette popover with 3–5 swatches plus "none"; tokens `textColors` light/dark, AA contrast on `paper`). Active state = inverted chip (`toolbarActive` / `onToolbarActive`). Highlight icon uses `highlightIcon`.

Ribbon: absolute, top 0, left 24, 14×70, bottom notch (V cut to 84% height). Accent color. Today only; the `TODAY` label shifts 26 right to clear it.

Editor typography (per font-size step, see `fontScale`):

| Block         | Font    | Size        | Weight                    | Line height                                |
| ------------- | ------- | ----------- | ------------------------- | ------------------------------------------ |
| Title (H1)    | serif   | body × 1.75 | 500, letter-spacing −1.5% | 1.15                                       |
| Subtitle (H2) | sans    | body × 1.05 | 600                       | 1.3                                        |
| Body          | serif   | body        | 400                       | 1.6                                        |
| Bold / italic | serif   | inherit     | 700 / italic 400          | inherit                                    |
| Lists         | serif   | body        | 400                       | 1.6, item gap 4                            |
| Highlight     | inherit | inherit     | inherit                   | background `highlight`, text `onHighlight` |
| Text color    | inherit | inherit     | inherit                   | text `textColors.<key>` (design pending)   |

States:

| State               | Differences                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Today, with text    | Ribbon, `TODAY`, trash visible                                                                                                                        |
| Editing             | Toolbar visible; swipe disabled                                                                                                                       |
| Today, empty        | Placeholder "How was your day?" (serif italic, muted); no trash                                                                                       |
| First use           | Today empty + swipe hint pill: dark pill (`toolbar` bg), arrow icon, "Swipe right to turn back a page", 40 above bottom. Shown once (`swipeHintSeen`) |
| Past day, empty     | No ribbon, relative label in muted, `›` enabled, placeholder "Nothing written on this day"                                                            |
| Delete confirmation | Scrim + centered dialog (see Dialogs). Body names the full date                                                                                       |

## Emotion of the day

[ADR 0016](../adr/0016-emotion-of-the-day-plutchik.md). Colors in `emotionColors` (tokens), inspired by Plutchik's wheel and tuned per theme: every dot is at least 3:1 against `paper` (graphics contrast), light and dark.

| Key          | Light     | Dark      |
| ------------ | --------- | --------- |
| joy          | `#9A7400` | `#E8C547` |
| trust        | `#5E8526` | `#B3D36A` |
| fear         | `#2C7048` | `#6FC28F` |
| surprise     | `#20788A` | `#6CC6D4` |
| sadness      | `#3159A0` | `#8DAAE6` |
| disgust      | `#77479A` | `#C49DE2` |
| anger        | `#B8382A` | `#EF8778` |
| anticipation | `#B85F14` | `#F0A45C` |

- **Journal header**: in the top row, left of the delete and Settings buttons.
  - No emotion: `SmilePlus` icon button (muted), accessible name "Set the emotion of the day".
  - Emotion set: pill (height 32, `track`, radius pill) with an 8 px dot and the label (sans 13, weight 600, ink). Touch area 44.
  - Never opens by itself; the page still opens ready to type.
- **Picker**: bottom sheet over the scrim, paper card with top radius 18, dialog padding plus the bottom safe-area inset, max width 480, enters with fade + 24 px rise (180 ms).
  - Title "What stood out most?" (dialog title), caption (sans 13, muted).
  - 4 rows × 2: each row is an opposite pair (Joy/Sadness, Trust/Disgust, Fear/Anger, Surprise/Anticipation). Option height 52, radius 10, `track`; selected option gets a 2 px `ink` border and a check icon (not inverted, so light dots keep their contrast in dark mode). 12 px dot + label (serif 17, 500). Radio semantics.
  - One tap selects, saves and closes. Actions: "Clear" (only when set) and "Close".
- **Days row**: written days with an emotion show a tag above the title: 8 px dot + label (sans 12, muted). Emotion-only days show only the tag. The label is always visible, so color is never the only cue; the row's accessible name includes it.
- "Delete this day" appears when the day has text or an emotion, and removes both.

## Sharing a day

[ADR 0017](../adr/0017-shared-day-links.md). Only shown when sharing is configured.

- **Journal header:** `Link2` icon button between the emotion chip and delete. Muted when the day is not shared, `accent` when it is. Shown when the day has text, an emotion, or an active share.
- **Share sheet** (same bottom sheet as the emotion picker):
  - Not shared: title "Share this day", body explaining that anyone with the link can read it and that the page is encrypted on the phone; primary "Create link" (ink, full width), "Close".
  - Shared: title "This day is shared", the link in a `track` box (selectable), "Expires {full date}" (sans 13, muted), primary "Send link" (system share sheet), "Update shared page" when the day changed after sharing (with an accent note), "Stop sharing" (danger text), "Close".
  - Errors inline in `danger` (network, or nothing to share).
- **Settings → Shared pages:** one row per active link (full date, "Expires …" caption) with "Stop sharing" in `danger`. "No day is shared." when empty.
- **Web viewer** (`apps/web`): same paper/ink palette and fonts, light/dark by `prefers-color-scheme`, max width 680. Day number (display serif 84), weekday italic, month/year sans; emotion pill; content with the editor's formats; footer "Shared privately from Folio. The writer can stop sharing at any time." States: incomplete link, no longer available (expired or revoked), connection error.

## Days

- Flat paper, no texture.
- Header: back arrow (left), Settings (right), screen title "Days" (serif 40, weight 500).
- Month section headers: sans 12, weight 600, uppercase, letter-spacing 14%, accent color, followed by a hairline (rule at 50%). Sticky.
- **Written day row** (button): day number (serif 28) over weekday abbreviation (sans 12, muted) in a 40-wide column; then title (serif 17, 500) and a 2-line preview (serif 15, line height 1.45, muted). Padding 12/24. Today shows a mini ribbon (8×30) at the far left.
- **Empty day row** (button, min height 44): day number (serif 17) + weekday (sans 12), all muted, followed by a dashed hairline (rule at 35%).
- Row title = first heading of the entry if any, else first line; preview = following plain text (`toPlainText`).
- Order: today first, backwards to the earliest reachable day.

## Settings

- Flat paper, no texture.
- Header: back arrow, title "Settings" (serif 40).
- Section labels: same style as Days month headers.
- **Appearance**
  - Theme: segmented control (System / Light / Dark). Track `track`, radius 12, padding 4; selected segment inverted (`segmentSelected` / `onSegmentSelected`), radius 9, height 44.
  - Text size: segmented control of four "Aa" glyphs sized 14/17/20/24 (S/M/L/XL), accessible names Small/Medium/Large/Extra large. Live preview sentence below at the selected body size.
  - Language: segmented control (System / English / Português), same style as Theme. Caption below in `hint` / `inkMuted`: "System follows your phone’s language." Language names are endonyms; only "System" is translated ([ADR 0027](../adr/0027-in-app-language-choice.md)).
- **Reminder** ([ADR 0026](../adr/0026-daily-reminder-local-notification.md))
  - Daily reminder (`Bell`): icon + title "Daily reminder" + caption "A quiet note once a day, if you’d like one" and a switch on the right (track `inkMuted` off / `accent` on, thumb `paper`). The whole row toggles; switch semantics. Off by default.
  - Time (`Clock`, only while on): icon + title "Time" + caption "Tap to change"; the chosen time on the right (sans 15 weight 600, `accent`), formatted for the device locale (21:00 or 9:00 PM). Tapping opens the system time picker. Default 21:00.
  - Turning it on asks for notification permission (Android 13+) only at that moment. If permission is refused, the switch stays off and a note appears under the row (sans 13, muted): "Notifications are off for Folio. To get the reminder, allow notifications for Folio in Android settings." followed by an "Open Android settings" link (`accent`, underlined, 44 touch target). The note disappears once the reminder is on.
  - Rows min height 56, separated by a hairline (rule at 20%), same as Backup.
  - The notification: title "How was your day?", body "A few lines are enough, whenever you feel like it." Channel "Daily reminder", default importance, no sound. Tapping it opens the Journal on today. No streaks, no counts, no guilt.
- **Backup**
  - Save to device (`FolderDown`): caption "Pick or create a folder, like Download/Folio. One plain-text file with every page. Not encrypted — keep it somewhere safe." Success dialog "Backup saved".
  - Share backup (`Share2`): caption "Send the file to Drive, email or another app".
  - Import backup (`Upload`): icon + title + caption "Restore pages from a Folio backup file".
  - Rows min height 56, separated by a hairline (rule at 20%).
- Footer: "Privacy policy" and "Source code" links side by side, centered, wrapping on narrow screens (sans 14 weight 500, `accent`, underlined, 44 touch target; "Source code" opens the GitHub repository in the browser), then "Folio" (serif italic 18) over version (sans 12), muted, centered at the bottom.

## Privacy policy

- Same header as Settings: back arrow, title (serif 40) from the policy.
- Last-updated line (sans 13, muted), then the summary.
- Sections: label header with hairline (same as Settings sections); paragraphs and list items in serif 16, line height 24, `ink`; list items spaced 16, optional bold lead (serif 700). Link blocks in `accent`, underlined, open in the browser. Text is selectable. No bullets.
- Text comes from `@folio/shared` ([ADR 0020](../adr/0020-privacy-policy-shared-source.md)).

## Dialogs

Shared anatomy: scrim (`scrim`), card on `paper`, radius 18, padding 24/22/14, shadow. Title serif 24 weight 500; body serif 16, line height 1.5, muted. Buttons right-aligned, sans 15 weight 600, height 44, min width 88, radius 10.

| Dialog          | Title               | Body                                                                                                 | Actions                                            |
| --------------- | ------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Delete day      | Delete this day?    | Everything written on {full date} will be erased. This can’t be undone.                              | Cancel (text) · **Delete** (`danger` / `onDanger`) |
| Import conflict | Overwrite {n} days? | This backup has pages for days you already wrote. Importing replaces them with the backup’s version. | Cancel (text) · **Overwrite** (`ink` / `paper`)    |

## Iconography

Stroke icons, 1.6 stroke, round caps/joins, 22 px in 44 px targets: chevron left/right, back arrow, sliders (Settings), trash, upload (export), download (import), list bullets, list numbers, highlighter. Pick a matching icon set at implementation time (e.g. a Lucide-style set) instead of hand-drawn paths.

## Paper grain

The prototype fakes grain with three layers of tiny dots:

| Layer | Dot radius | Tile  | Light alpha     | Dark alpha      |
| ----- | ---------- | ----- | --------------- | --------------- |
| A     | 0.6 px     | 7×7   | 8% of `#5A4628` | 6% of `#ECE7DF` |
| B     | 0.5 px     | 11×13 | 6%              | 4%              |
| C     | 0.7 px     | 17×19 | 8%              | 6%              |

Implementation target: a pre-rendered, seamless noise PNG tile per theme (@1x/@2x/@3x) rendered behind the editor with `ImageBackground` (`resizeMode="repeat"`), the editor WebView on a transparent background. Aim for "fine paper fibre", never a visible pattern and never anything that reads as punctuation. Validate in the editor spike ([spike 0002](../spikes/0002-tentap-editor.md)).

## Motion

- Day swipe: page slides horizontally with the finger, snaps with a spring (no bounce past today).
- `‹ ›` arrows: the same horizontal slide as a completed swipe (~220 ms), so both ways of turning a page look alike.
- Toolbar: fades/slides up with the keyboard.
- Dialogs: scrim fade + card scale from 0.96, ~180 ms.
- Swipe hint: fades in after ~600 ms on first use, dismisses on first swipe or after a few seconds.

## Accessibility

- Touch targets ≥ 44 px.
- Text contrast AA in both themes; muted text colors were chosen to pass on `paper`.
- Every icon-only button has an accessibility label (see the canvas `aria-label`s).
- Font scale S–XL must not break layouts; the Journal header does not scale with it.
