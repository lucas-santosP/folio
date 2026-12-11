import {
  CONTENT_FORMAT_VERSION,
  isEmptyContent,
  normalizeContent,
  parseContent,
  type ContentDocument,
} from "@/features/editor";
import type { BackupRow } from "@/features/entries";
import { compareLocalDates, isLocalDate, today } from "@/lib/dates";
import { toEmotionKey, type EmotionKey } from "@/lib/emotions";

export const BACKUP_APP = "folio";
export const BACKUP_VERSION = 1;

type BackupEntry = {
  date: string;
  formatVersion: number;
  content: ContentDocument;
  emotion?: EmotionKey;
  createdAt: number;
  updatedAt: number;
};

type BackupFile = {
  app: typeof BACKUP_APP;
  backupVersion: typeof BACKUP_VERSION;
  exportedAt: string;
  entries: BackupEntry[];
};

export type ParsedBackup = { ok: true; rows: BackupRow[] } | { ok: false };

export function buildBackup(rows: BackupRow[], now: Date = new Date()): string {
  const file: BackupFile = {
    app: BACKUP_APP,
    backupVersion: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    entries: rows.map((row) => ({
      date: row.date,
      formatVersion: row.formatVersion,
      content: parseContent(row.content),
      ...(row.emotion ? { emotion: row.emotion } : {}),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    })),
  };
  return JSON.stringify(file, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function timestampOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;
}

export function parseBackup(text: string, now: number = Date.now()): ParsedBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false };
  }
  if (
    !isRecord(data) ||
    data.app !== BACKUP_APP ||
    data.backupVersion !== BACKUP_VERSION ||
    !Array.isArray(data.entries)
  ) {
    return { ok: false };
  }

  const latestDay = today();
  const rows: BackupRow[] = [];
  const seen = new Set<string>();
  for (const entry of data.entries) {
    if (!isRecord(entry) || typeof entry.date !== "string" || !isLocalDate(entry.date)) {
      return { ok: false };
    }
    if (seen.has(entry.date)) {
      return { ok: false };
    }
    seen.add(entry.date);
    if (
      typeof entry.formatVersion !== "number" ||
      entry.formatVersion > CONTENT_FORMAT_VERSION ||
      !isRecord(entry.content)
    ) {
      return { ok: false };
    }
    if (compareLocalDates(entry.date, latestDay) > 0) {
      continue;
    }
    const emotion = toEmotionKey(entry.emotion);
    const normalized = normalizeContent(entry.content);
    const empty = isEmptyContent(normalized);
    if (empty && !emotion) {
      continue;
    }
    const content = empty ? "" : normalized;
    const createdAt = timestampOr(entry.createdAt, now);
    rows.push({
      date: entry.date,
      content,
      formatVersion: CONTENT_FORMAT_VERSION,
      emotion,
      createdAt,
      updatedAt: timestampOr(entry.updatedAt, createdAt),
    });
  }
  return { ok: true, rows };
}
