# 0014 — Tiptap JSON as the canonical content format

Status: Accepted · 2026-11-29 · Supersedes [0005](0005-markdown-canonical-format.md)

## Context

[0005](0005-markdown-canonical-format.md) stored entries as Markdown because the native editor spoke Markdown and every format fit it. With the hybrid editor ([0013](0013-hybrid-editor-tentap.md)):

- Text colors are back in scope, and Markdown has no syntax for color.
- `==highlight==` needs a custom tokenizer, and `@tiptap/markdown` is an early release.
- The editor's lossless native format is the ProseMirror/Tiptap JSON document.

## Decision

Entries store the **Tiptap JSON document** (`editor.getJSON()`), serialized as a string, plus a `formatVersion` integer.

Allowed content (anything else is dropped on save and on import):

| Kind  | Allowed                                                                                                                     |
| ----- | --------------------------------------------------------------------------------------------------------------------------- |
| Nodes | `doc`, `paragraph`, `heading` (level 1 = Title, 2 = Subtitle), `bulletList`, `orderedList`, `listItem`, `text`, `hardBreak` |
| Marks | `bold`, `italic`, `highlight` (single color, no attributes), text color                                                     |

**Colors are stored as palette keys, never hex** (for example `rust`, `moss`, `plum`). Each key maps to a light and a dark value in `tokens.ts`, so themes can remap them. The exact representation in the mark (a custom attribute or a CSS variable reference such as `var(--text-rust)` through Tiptap's `Color`) is decided in [spike 0002](../spikes/0002-tentap-editor.md); either way the stored value is the key, and unknown keys are dropped.

`src/features/editor` owns the format and exposes pure helpers to the rest of the app:

- `normalizeContent(json)`: enforce the allowed schema and palette.
- `isEmptyContent(json)`: no text left → the entry row is deleted.
- `toPlainText(json)`: Days previews and future search.
- `toMarkdown(json)`: readable export (colors dropped, highlight as `==text==`).
- A native read-only renderer for previews ([0013](0013-hybrid-editor-tentap.md)).

## Consequences

- Lossless round-trip with the editor; no parser in the save path.
- Storage is not human-readable. Export compensates: the zip carries the JSON (lossless, used by import) and a Markdown copy per day (readable, for the user).
- `formatVersion` allows migrating stored documents if the schema changes.
- Content is still a single string column, so E2EE in phase 2 ([0002](0002-cloud-sync-e2ee-firebase.md)) is unaffected.

## Alternatives rejected

- **Markdown** (0005): no colors; custom highlight tokenizer on an early-release package; a parse/serialize step on every save.
- **HTML**: TenTap's default, but verbose, colors end up as inline styles (hex), needs sanitizing, and gains nothing over JSON.
