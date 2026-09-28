# 0006 — Styling with Unistyles 3

Status: Accepted · 2026-09-28

## Context

Tailwind is a web-only preference and is not used in this React Native app. Core styling needs: light/dark/system theme with manual override, and a global font scale. The editor takes style objects, not class names.

## Decision

Unistyles 3: `StyleSheet.create`-compatible API, themes and runtime values resolved natively without re-rendering the tree on theme change.

`src/theme/tokens.ts` is the single source of truth. Unistyles themes are built from it, and the editor wrapper maps the same tokens into the editor's style props.

## Consequences

- Requires New Architecture (already required).
- No DSL beyond `StyleSheet`.

## Alternatives rejected

- Plain `StyleSheet` + theme context: re-renders on theme change, `useTheme()` boilerplate everywhere.
- NativeWind / Uniwind: Tailwind is not wanted in React Native.
- Tamagui / Restyle: full UI systems, too heavy for three screens.
