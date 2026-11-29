# 0004 — Native editor: react-native-enriched-markdown

Status: Superseded by [0013](0013-hybrid-editor-tentap.md) · 2026-09-28

## Context

Required formatting: bold, italic, Title/Subtitle/Body levels, bulleted and numbered lists, one yellow highlight. Text colors were wanted but optional.

Constraints:

- **No WebView.** This is a React Native app.
- Building a native editor from scratch is not acceptable.

Research, Sep 2026:

| Library                                             | Native  | Text color                                                                                         | Highlight                                        | Verdict                                |
| --------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------- |
| `react-native-enriched-markdown` (Software Mansion) | yes     | no                                                                                                 | yes in rendering (`==text==`); input unconfirmed | **chosen**                             |
| `react-native-enriched-html` (Software Mansion)     | yes     | no ([issue #543](https://github.com/software-mansion/react-native-enriched-html/issues/543), open) | unconfirmed                                      | fallback                               |
| `react-native-live-markdown` (Expensify)            | yes     | no                                                                                                 | no                                               | shows markdown syntax, not WYSIWYG     |
| `expo-rte`                                          | yes     | no                                                                                                 | no                                               | experimental, very low adoption        |
| `react-native-cn-richtext-editor`                   | JS      | yes                                                                                                | yes                                              | deprecated; successor is WebView-based |
| `@10play/tentap-editor`                             | WebView | yes                                                                                                | yes                                              | rejected: WebView                      |

Expo's rich-text guide lists the two Software Mansion libraries first.

## Decision

Use `react-native-enriched-markdown`. Text colors leave the MVP.

Before building features on it, run a **1–2 day spike on a real Android device** validating:

1. Highlight applied from the input (not only rendered).
2. Title/Subtitle headings and both list types.
3. Keyboard behavior and a toolbar docked above the keyboard.
4. Performance with a long entry.
5. Styling from theme tokens (paper colors, serif font, font scale).
6. Three editor instances mounted at once inside the day pager ([0010](0010-day-navigation.md)).

Spike code and checklist: [spike 0001](../spikes/0001-editor-pager.md). Source review already found two gaps (no highlight in the input, no per-heading font family); see the spike doc.

If the spike fails, fall back to `react-native-enriched-html` and revisit [0005](0005-markdown-canonical-format.md).

## Consequences

- Requires New Architecture and a dev build (no Expo Go). Accepted project-wide.
- The input is uncontrolled: content is read through events/ref, not React state.
- Only `src/features/editor` imports the library.
