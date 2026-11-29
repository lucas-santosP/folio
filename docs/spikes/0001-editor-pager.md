# Spike 0001 — Editor, day pager and paper grain

Status: **Superseded** by [spike 0002](0002-tentap-editor.md) after [ADR 0013](../adr/0013-hybrid-editor-tentap.md) · 2026-09-28

Kept as the record of why the native editor was dropped (see Findings). The pager, header and paper grain code is reused by spike 0002; this checklist is not run.

Validates [ADR 0004](../adr/0004-native-editor-enriched-markdown.md) and [ADR 0010](../adr/0010-day-navigation.md) on a real Android device before features are built on them.

## What the spike contains

- Route `folio://spike` (`src/app/spike.tsx`, dev builds only; production redirects to `/`).
- `DayPager` (`src/features/pager/day-pager.tsx`): 3-page window on Gesture Handler + Reanimated, disabled while the editor is focused, bounded between 14 days ago and today.
- `DiaryEditor` + `FormattingToolbar` (`src/features/editor/`): `react-native-enriched-markdown` input styled from tokens, toolbar docked above the keyboard with `react-native-keyboard-controller`.
- `Paper` (`src/features/pager/paper.tsx`): paper grain PNG tile repeated behind a transparent editor.
- Seed content: today = every format; yesterday = a 40-paragraph page (performance); older days = empty.
- "Show stored markdown" button: shows what would be saved (after the highlight conversion).
- Content lives in memory only; nothing is written to the database.

## How to run

1. Install JDK 17 and Android Studio (SDK + emulator or a device with USB debugging). Set `JAVA_HOME` and `ANDROID_HOME`.
2. `bun install`, then `bun run android` (first build takes a while).
3. Open the spike: `adb shell am start -W -a android.intent.action.VIEW -d "folio://spike" dev.lucassantosp.folio`
4. Prefer a **physical device** for keyboard and performance checks.

## Checklist

Fill in the result column (pass / fail + notes, screenshots in the PR).

| #   | Check                   | Pass criteria                                                                                                                      | Result |
| --- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | Fonts in body text      | Body is Newsreader (opsz 18), not the system serif                                                                                 |        |
| 2   | Bold / italic           | Toolbar toggles work; bold uses the real Newsreader Bold (no smeared synthetic bold); italic uses the real italic                  |        |
| 3   | H1 / H2                 | Toggle works, sizes follow the font scale                                                                                          |        |
| 4   | Heading fonts vs design | Compare with the canvas: H1 should look like NewsreaderSubhead Medium, H2 like Instrument Sans SemiBold (see Known gaps)           |        |
| 5   | Lists                   | Bulleted and numbered lists toggle; Enter continues the list; item spacing looks like the design                                   |        |
| 6   | Highlight               | Toolbar highlight marks the selection in yellow with dark text; background hugs the text reasonably (not a full line-height block) |        |
| 7   | Highlight round-trip    | "Show stored markdown" shows `==text==`; leaving and coming back to the day keeps the highlight                                    |        |
| 8   | Toolbar + keyboard      | Toolbar sits right above the keyboard, follows it on open/close, never covers the caret; last lines stay reachable while typing    |        |
| 9   | Swipe                   | With keyboard closed: swipe right = previous day, left = next day; locked at today (rubber band); locked at the earliest day       |        |
| 10  | Swipe off while editing | With keyboard open, horizontal drags select text / move the caret and never turn the page                                          |        |
| 11  | Arrows                  | ‹ › change the day; › disabled on today                                                                                            |        |
| 12  | Three editors           | Neighbour pages render their content during the swipe; no flash or jump when the page settles                                      |        |
| 13  | Long page               | Yesterday's 40 paragraphs: typing, scrolling and swiping stay smooth (no visible lag)                                              |        |
| 14  | Grain                   | Visible as paper texture, never mistaken for punctuation, at font size S and XL; fine in dark mode                                 |        |
| 15  | Font scale              | Change text size in Settings, reopen the spike: editor text and headings scale                                                     |        |
| 16  | Dark mode               | Switch theme in Settings: editor, toolbar, highlight and grain all switch                                                          |        |

## Findings from reading the library source (v1.0.2)

These were found before the device run and shaped the spike:

1. **No highlight in the input.** `EnrichedMarkdownTextInput` has no highlight style or toggle (`==text==` is only parsed by the read-only `EnrichedMarkdownText`). Workaround in place: the input's **spoiler** style is used as the highlight. It draws a foreground + background color span and serializes as `||text||`. `features/editor/markdown.ts` converts `==` ↔ `||` at the editor boundary, so storage stays `==highlight==` ([ADR 0005](../adr/0005-markdown-canonical-format.md)). The built-in "Format" selection menu is disabled so users never see "Spoiler".
2. **Headings cannot change font family.** Heading styles accept only `fontSize`, `fontWeight` and `color`, and the weight only switches bold on at ≥ 700. So in the editor, H1 renders as Newsreader Regular (opsz 18) at title size and H2 as Newsreader Regular at subtitle size, instead of NewsreaderSubhead Medium and Instrument Sans SemiBold from the approved design.
3. **Bold/italic** are applied as Android `StyleSpan(BOLD/ITALIC)` on the input typeface. With the XML font family generated by `expo-font`, Android should resolve the real Bold / Italic files; check #2 confirms it.

## Known gaps and options

| Gap                               | Options                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heading fonts (finding 2)         | **A.** Accept serif headings in the editor (design deviation, zero cost). **B.** Patch the library (`bun patch`): add `fontFamily` to `HeadingStyle` and resolve it in `InputHeadingSpan` via `ReactFontManager`; small Kotlin change plus the codegen prop, maintained until upstreamed. **C.** Open an upstream issue/PR and use A until it lands. |
| Highlight via spoiler (finding 1) | Works if checks #6–#7 pass. If upstream adds a real highlight to the input, switch and drop the conversion.                                                                                                                                                                                                                                          |

Decide after the device run; record the decision in ADR 0004.
