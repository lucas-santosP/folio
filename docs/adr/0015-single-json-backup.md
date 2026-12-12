# 0015 — Backup as a single JSON file

Status: Accepted · 2026-12-10 · Supersedes the export part of [0014](0014-tiptap-json-content-format.md) and the export format in [0001](0001-local-first-no-backend-mvp.md)

## Context

The planned export was a `.zip` holding one lossless JSON file per day, one readable Markdown file per day and a manifest. In practice:

- The zip needs a compression library and a two-level format (archive + files) to validate on import.
- The readable Markdown copy is a second format to maintain, and nobody asked for it yet.
- The native work is the same either way: a file must be written, handed to the share sheet and picked back on import.

## Decision

Export writes **one JSON file**, `folio-backup-YYYY-MM-DD.json`:

```json
{
  "app": "folio",
  "backupVersion": 1,
  "exportedAt": "2026-12-10T13:00:00.000Z",
  "entries": [
    {
      "date": "2026-12-10",
      "formatVersion": 1,
      "content": { "type": "doc", "content": [] },
      "emotion": "joy",
      "createdAt": 1765371600000,
      "updatedAt": 1765371600000
    }
  ]
}
```

- `content` is the Tiptap document as an object (not a string), produced and consumed only through the editor helpers.
- Import validates the envelope, every date and duplicates, and runs every document through `normalizeContent`, so unknown nodes, marks and colors are dropped exactly as on save.
- `emotion` is optional (added by [0016](0016-emotion-of-the-day-plutchik.md)); unknown keys are dropped. Entries with empty content and no emotion are skipped. If any date already has content, the user is asked once: **Overwrite** or **Cancel**. Import is a single transaction.
- No readable Markdown copy. `toMarkdown` stays in the editor helpers for debugging and a possible future "export as text".

Two ways out: **Save to device** picks a folder through the Storage Access Framework (`Directory.pickDirectoryAsync`) and writes the file there; **Share backup** hands it to the share sheet. The share sheet alone was not enough: many Android devices (and the emulator) offer no "save to Files" target in it.

Native pieces: `expo-file-system` (write/read, folder picker), `expo-sharing` (share sheet), `expo-document-picker` (pick the file on import). All are Expo SDK modules with New Architecture support.

## Consequences

- No zip dependency; the format is readable in any text editor (as JSON).
- The file is plain text and contains the whole diary. The export caption says so ([0003](0003-no-local-encryption.md)).
- `backupVersion` is independent from the per-entry `formatVersion`, so new per-day fields (for example a day's emotion) are added as optional keys without breaking older backups.
- One file means the whole diary is held in memory on export and import. Fine for text diaries; revisit if entries ever carry media (out of scope forever, see product).

## Alternatives rejected

- **Zip with JSON + Markdown per day:** extra dependency and format for a readable copy no one requested.
- **JSON + optional single Markdown file:** deferred; can be added later without changing the backup format.
