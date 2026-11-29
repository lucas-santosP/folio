# 0010 — Day navigation: conditional swipe + Days list

Status: Accepted · 2026-09-28 · Pending validation spike

## Context

The wanted feel is a notebook: swipe sideways to change days. Horizontal gestures conflict with text selection and cursor movement inside an editor. Jumping far back must not take dozens of swipes. A grid month calendar was rejected for visual and logic complexity.

## Decision

- **Journal:** horizontal swipe changes day **only while the editor is not focused**. With the keyboard open, gestures belong to the text.
- Header **‹ ›** arrows always work; `›` is disabled on today.
- Tapping the header date opens **Days**: a vertical `FlashList` of every day from today backwards, sticky month headers, previews for written days, compact muted rows for empty days.
- A one-time hint teaches the swipe.
- Implementation: `DayPager` with a 3-page window (previous/current/next) on Gesture Handler + Reanimated, recentering after each completed swipe. Only the current page hosts the live editor; neighbours render a native read-only preview ([0013](0013-hybrid-editor-tentap.md)).

## Consequences

- Swipe discoverability relies on the hint.
- Pager and editor must be validated together in [spike 0002](../spikes/0002-tentap-editor.md): focus/blur detection through the WebView bridge, gesture enable/disable, preview ↔ editor swap on settle.

## Alternatives rejected

- Always-on swipe: conflicts with editing.
- Grid month calendar: design and complexity.
- Only-written-days list: empty past days become unreachable except by arrows.
- `react-native-pager-view`: awkward with an unbounded, dynamic page set.
