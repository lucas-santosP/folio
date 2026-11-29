# 0013 — Hybrid editor: Tiptap in a WebView via TenTap

Status: Accepted · 2026-11-29 · Pending validation spike · Supersedes [0004](0004-native-editor-enriched-markdown.md)

## Context

[0004](0004-native-editor-enriched-markdown.md) chose a native editor (`react-native-enriched-markdown`) under a "no WebView" constraint. Reading its source for [spike 0001](../spikes/0001-editor-pager.md) showed two gaps that hit the requirements the product values most:

- **No highlight in the input.** Only a workaround through the spoiler style.
- **Headings cannot change font family.** Title and Subtitle cannot use NewsreaderSubhead and Instrument Sans as the approved design does ([fonts](../design/fonts.md)). Closing it means patching Kotlin in a third-party library.
- **No text colors** in any native React Native editor researched in 0004.

The "no WebView" constraint was a preference against an app built as a web page. It does not rule out one web component inside a native app. The native React Native editor ecosystem is two libraries. The web one (ProseMirror/Tiptap, Lexical) is mature and does all of the above with CSS.

## Decision

**Hybrid app:** everything is native (React Native, Expo Router, pager, header, toolbar, lists, settings) except the **text editing surface**, which is Tiptap v3 running in a WebView.

Integration through **TenTap** (`@10play/tentap-editor`, MIT):

- Wraps Tiptap v3 with an RN ↔ WebView bridge, ready-made bridges for bold, italic, headings, lists, highlight and color, and a native keyboard module.
- v1.1.0 (2026-10-19) fixed many Android focus/IME/keyboard issues; New Architecture (bridgeless) supported; Expo dev build supported.
- Fonts: the `.ttf` files already embedded by `expo-font` (`res/font`) are declared with `@font-face` from `file:///android_res/font/` in the editor CSS.

Shape of the integration (hypotheses the spike validates, see [spike 0002](../spikes/0002-tentap-editor.md)):

1. **One live editor.** Only the current day has a WebView editor. Neighbour pages in the pager and the Days list render content with a small **native read-only renderer** over the stored JSON ([0014](0014-tiptap-json-content-format.md)). Keeps memory and startup cost to one WebView.
2. **Native toolbar.** Our own toolbar (design spec) calls editor commands through the bridge and reads active state from the bridge state. TenTap's built-in `Toolbar` is not used.
3. **Restricted schema.** Only the product formats exist in the editor: paragraph, Title (H1), Subtitle (H2), bulleted list, numbered list, bold, italic, highlight, text color. Everything else (strike, underline, code, blockquote, link, code block, rule) is removed from the schema, so paste and input rules cannot produce it. If the default bridges cannot drop them, use TenTap's **advanced setup** (own web bundle built with Vite).
4. **Styling from tokens.** Editor CSS is generated from `src/theme/tokens.ts` (colors per theme, font scale, typography) and injected through the bridge (`CoreBridge.configureCSS`, `injectCSS` on theme or font-scale change). Transparent background over the native paper grain.
5. **Same font files** as the native UI (the generated static cuts), so the native preview and the live editor lay out the same text the same way.

## WebView hardening

The editor WebView only ever shows local content:

- No remote URLs: the editor HTML is bundled; navigation away from it is blocked.
- File access limited to what loading the bundled fonts requires.
- Pasted content is filtered by the restricted ProseMirror schema (unknown nodes and marks are dropped).
- No analytics, no third-party scripts in the web bundle.

## Consequences

- Fidelity: highlight, colors and per-level heading fonts come from CSS. The heading-font gap of 0004 disappears.
- New dependencies: `@10play/tentap-editor`, `react-native-webview` (check SDK 57 / New Architecture compatibility at install, per CLAUDE.md). `react-native-enriched-markdown` is removed.
- Only `src/features/editor` imports TenTap or the WebView. The rest of the app sees entry content as an opaque value plus helpers ([0014](0014-tiptap-json-content-format.md)).
- Two runtimes to debug: Hermes and the WebView (`chrome://inspect`).
- Keyboard handling has two candidates: TenTap's own (`EditorKeyboardAvoidingView`, `useKeyboard`) and `react-native-keyboard-controller` already in the app. The spike picks one owner.
- If advanced setup is needed, the web bundle is a build step (`editor-web/`, Vite). Whether its output is committed or generated is decided in the spike.
- Maestro must drive text inside the WebView; the spike checks it.

## Alternatives rejected

- **Expo DOM components** (`'use dom'`, `@expo/dom-webview`): first-party, plain Tiptap in React, full control. Rejected for now because keyboard, focus, IME and caret handling would be ours to build, and TenTap already ships those fixes for Android. Fallback if TenTap fails the spike.
- **Native editor with a Kotlin patch** (0004 option B): solves heading fonts only; no colors; ongoing patch maintenance.
- **Whole app as web (Capacitor/PWA)**: loses native navigation, gestures and the work done.
- **Lexical**: viable engine, but no React Native wrapper comparable to TenTap.
