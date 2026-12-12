# 0005 — Markdown as the canonical content format

Status: Superseded by [0014](0014-tiptap-json-content-format.md) · 2026-09-28

## Decision

Entries are stored as Markdown strings.

Supported subset: `**bold**`, `*italic*`, `#` (Title), `##` (Subtitle), `-` lists, `1.` lists, `==highlight==`. Anything else coming from an import is kept as text.

## Why

- A diary is lifelong content. Markdown outlives any app or library.
- Export is trivial: the stored content already is the exported file.
- Plain text extraction for future search is nearly free.
- The whole formatting scope fits Markdown.

## Consequences

- If text colors return, they need a syntax extension. Colors must be stored as theme tokens, never hex, so light/dark themes can remap them.

## Alternatives rejected

- HTML (`react-native-enriched-html`): needs sanitizing, worse export, no concrete gain without color support.
