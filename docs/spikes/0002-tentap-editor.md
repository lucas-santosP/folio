# Spike 0002 — TenTap editor, native preview and day pager

Status: **Promoted to Journal · physical-device checks pending** · 2026-11-29

## Emulator run (2026-11-29)

Accepted as the base for the Journal after the first emulator run:

- Fonts from the design render in the WebView (Newsreader body, NewsreaderSubhead H1, Instrument Sans H2, real bold/italic).
- Highlight, the four provisional colors, lists and the paper grain behind the transparent WebView render as specified.
- Focus, caret, typing and the native toolbar on focus work.
- Fixed during the run: the Journal day number was clipped on Android (line height smaller than the font size).

**Deferred to a physical device** (the emulator exposes the host keyboard as a hardware keyboard, so Gboard only shows its compact bar): checks 10 (toolbar docked above the keyboard), 11 (typing feel), 1 and 15 (startup and memory numbers), 13 and 14 (swap and long-page smoothness). Run them before the first release build; anything failing reopens ADR 0013.

Validates [ADR 0013](../adr/0013-hybrid-editor-tentap.md), [ADR 0014](../adr/0014-tiptap-json-content-format.md) and [ADR 0010](../adr/0010-day-navigation.md) on the Android emulator (then a physical device) before features are built on them. Replaces the editor half of [spike 0001](0001-editor-pager.md); the pager, header and paper grain code from 0001 is reused.

## Scope

- Built as route `folio://spike`; after the first emulator run it was **promoted to the Journal** (`src/app/index.tsx`) and the spike route removed. Seed content (`features/pager/dev-seed.ts`) and the JSON/Markdown debug panel only exist in dev builds; content is still in memory until the entries feature lands.
- Install `@10play/tentap-editor` + `react-native-webview` with `expo install`; remove `react-native-enriched-markdown` and the spoiler/markdown conversion.
- `features/editor`:
  - `DiaryEditor`: `RichText` + `useEditorBridge`, restricted bridges, CSS generated from tokens, fonts via `@font-face` from `file:///android_res/font/`.
  - `FormattingToolbar`: existing native toolbar, rewired to bridge commands and bridge state; adds the color button (placeholder palette until design).
  - `content.ts`: `normalizeContent`, `isEmptyContent`, `toPlainText`, `toMarkdown`.
  - `ContentPreview`: native read-only renderer of the JSON.
- `DayPager`: current page = live editor; neighbours = `ContentPreview`.
- Seed content: today = every format including colors; yesterday = 40 paragraphs; older = empty. In memory only.
- Debug panel: "Show stored JSON" and "Show Markdown export".
- Text color palette: 4 **provisional** colors (`rust`, `moss`, `ocean`, `plum`) in `tokens.ts` until the palette is designed.

## Answered by reading the TenTap 1.1.0 source

- **Q1 — no advanced setup needed.** The built-in editor page only activates the bridges the native side passes in `bridgeExtensions` (`selectActiveBridges` in `web/extensions.ts`). `CoreBridge` brings only `Document`, `Paragraph` and `Text`. Passing Core, Bold, Italic, Heading (`levels: [1, 2]`), BulletList, OrderedList, Highlight, Color, History, HardBreak and Placeholder yields exactly the product schema. Check #7 confirms on device.
- **Q2 — Tiptap `Color` with a CSS variable.** `setColor("var(--text-rust)")` stores the palette key inside a CSS variable reference; the editor CSS defines `--text-<key>` per theme. Highlight works the same way (`var(--highlight)`, since TenTap configures Highlight as multicolor). `normalizeContent` keeps only known keys.
- **Q4 — implemented as remount per day.** The current page's slot is keyed by date, so each day change mounts a new WebView; the native preview covers it until the editor reports `isReady`. Check #1 and #13 measure whether that is good enough or a single reused WebView is needed.

## Questions the spike answers

| #   | Question                                                                                                                           | Decides                         |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Q1  | Can the default bridges drop strike/underline/code/blockquote/link/code block/rule from the schema, or is advanced setup required? | Build step `editor-web/` or not |
| Q2  | Color storage: Tiptap `Color` with `var(--text-<key>)`, or a custom mark attribute holding the key?                                | ADR 0014 detail                 |
| Q3  | Keyboard owner: TenTap (`EditorKeyboardAvoidingView`, `useKeyboard`) or `react-native-keyboard-controller` (`KeyboardStickyView`)? | One keyboard stack              |
| Q4  | One WebView reused across days (`setContent` on day change) vs one per current page (remount)?                                     | Pager integration               |
| Q5  | Does the native preview match the live editor closely enough that the swap on settle is invisible?                                 | Preview approach                |
| Q6  | Can Maestro type into and assert text inside the editor WebView?                                                                   | E2E strategy (ADR 0011)         |

## Checklist

Fill in the result column (pass / fail + notes). Measure on the emulator first; repeat 1, 10, 13 and 15 on a physical device.

| #   | Check                 | Pass criteria                                                                                               | Result |
| --- | --------------------- | ----------------------------------------------------------------------------------------------------------- | ------ |
| 1   | Startup               | Editor interactive ≤ 500 ms after the Journal appears; no white flash (transparent background from frame 1) |        |
| 2   | Fonts                 | Body Newsreader (opsz 18), H1 NewsreaderSubhead Medium, H2 Instrument Sans SemiBold, real bold and italic   |        |
| 3   | Typography vs design  | Sizes, line heights, block gap and list spacing match the screen specs at every font scale                  |        |
| 4   | Formats               | Bold, italic, H1, H2, bulleted and numbered lists toggle from the native toolbar; active state is correct   |        |
| 5   | Highlight             | Yellow marker with dark text; hugs the text                                                                 |        |
| 6   | Colors                | Palette applies and removes color; stored as keys; dark mode remaps them                                    |        |
| 7   | Restricted schema     | Pasting rich text (bold, link, quote, image, table) keeps only allowed formats; `> `, `~~` do nothing       |        |
| 8   | JSON round-trip       | Stored JSON reloads identically after leaving and returning to the day                                      |        |
| 9   | Markdown export       | `toMarkdown` output is readable; highlight as `==text==`                                                    |        |
| 10  | Keyboard + toolbar    | Toolbar docked above the keyboard, follows open/close, never covers the caret; last lines reachable         |        |
| 11  | Typing feel           | Autocorrect, suggestions, long-press selection, cursor handles, Gboard swipe typing all behave normally     |        |
| 12  | Swipe                 | Keyboard closed: swipe changes day, bounds respected; keyboard open: horizontal drags never turn the page   |        |
| 13  | Preview ↔ editor swap | Neighbours render through `ContentPreview`; no visible jump or reflow when the page settles                 |        |
| 14  | Long page             | 40 paragraphs: typing, scrolling and swiping stay smooth                                                    |        |
| 15  | Memory                | App memory with the editor open stays reasonable (note the number from Android Studio profiler)             |        |
| 16  | Grain                 | Paper grain visible through the transparent WebView in both themes                                          |        |
| 17  | Theme and font scale  | Switching theme or font scale updates the open editor without reload                                        |        |
| 18  | Background flush      | Sending the app to background while typing keeps the last keystrokes (content read before pause)            |        |
| 19  | Hardening             | No network requests from the WebView; tapping link-like text does not navigate                              |        |
| 20  | Maestro               | A flow can type into the editor and assert the text                                                         |        |

## Exit criteria

- Pass on 1–14 and 16–19 → keep ADR 0013/0014 as accepted, record Q1–Q6 answers in them, build features.
- Fail on typing feel, keyboard or startup with no fix inside TenTap → spike the **Expo DOM component** fallback (ADR 0013 alternatives) against the same checklist.
