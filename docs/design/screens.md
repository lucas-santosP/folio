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

## Emotion of the day (design pending)

Requirements for the design round ([ADR 0016](../adr/0016-emotion-of-the-day-plutchik.md)):

- Pick one of 8 emotions (Joy, Trust, Fear, Surprise, Sadness, Disgust, Anger, Anticipation) from the Journal page in one or two taps; change or clear it the same way.
- Must not compete with writing: the page still opens ready to type, and the picker never opens by itself.
- A compact marker per emotion that works at Days-row size and in both themes (AA contrast); color alone must not be the only cue (label or glyph for accessibility).
- Days row: marker next to the day number for days with an emotion; a day with only an emotion shows as a written day without preview text.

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
- **Backup**
  - Export diary: icon + title + caption "One plain-text file with every page. Not encrypted — keep it somewhere safe."
  - Import backup: icon + title + caption "Restore pages from a Folio backup file".
  - Rows min height 56, separated by a hairline (rule at 20%).
- Footer: "Folio" (serif italic 18) over version (sans 12), muted, centered at the bottom.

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
