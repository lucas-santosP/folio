import { count, desc, eq, inArray, min } from "drizzle-orm";

import { db } from "@/db/client";
import { entries } from "@/db/schema";
import { CONTENT_FORMAT_VERSION, isEmptyContent } from "@/features/editor";
import { isLocalDate, type LocalDate } from "@/lib/dates";
import { toEmotionKey, type EmotionKey } from "@/lib/emotions";
import { uuidv7 } from "@/lib/uuid";

import { notifyEntriesReplaced } from "./entries-events";

export function readEntryContent(date: LocalDate): string {
  const row = db
    .select({ content: entries.content })
    .from(entries)
    .where(eq(entries.date, date))
    .get();
  return row?.content ?? "";
}

export type DayRecord = {
  content: string;
  emotion: EmotionKey | null;
  updatedAt: number | null;
};

export function readDayRecord(date: LocalDate): DayRecord {
  const row = db
    .select({ content: entries.content, emotion: entries.emotion, updatedAt: entries.updatedAt })
    .from(entries)
    .where(eq(entries.date, date))
    .get();
  return {
    content: row?.content ?? "",
    emotion: toEmotionKey(row?.emotion),
    updatedAt: row?.updatedAt ?? null,
  };
}

export function readEntryEmotion(date: LocalDate): EmotionKey | null {
  const row = db
    .select({ emotion: entries.emotion })
    .from(entries)
    .where(eq(entries.date, date))
    .get();
  return toEmotionKey(row?.emotion);
}

function readStoredRow(date: LocalDate) {
  return db
    .select({ content: entries.content, emotion: entries.emotion })
    .from(entries)
    .where(eq(entries.date, date))
    .get();
}

function upsertEntry(date: LocalDate, content: string, emotion: EmotionKey | null): void {
  const now = Date.now();
  db.insert(entries)
    .values({
      id: uuidv7(now),
      date,
      content,
      formatVersion: CONTENT_FORMAT_VERSION,
      emotion,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: entries.date,
      set: { content, formatVersion: CONTENT_FORMAT_VERSION, emotion, updatedAt: now },
    })
    .run();
}

export function saveEntryContent(date: LocalDate, content: string): void {
  const existing = readStoredRow(date);
  const emotion = toEmotionKey(existing?.emotion);
  const empty = isEmptyContent(content);
  if (empty && !emotion) {
    deleteEntry(date);
    return;
  }
  const next = empty ? "" : content;
  if (existing?.content === next) {
    return;
  }
  upsertEntry(date, next, emotion);
}

export function saveEntryEmotion(date: LocalDate, emotion: EmotionKey | null): void {
  const existing = readStoredRow(date);
  const content = existing && !isEmptyContent(existing.content) ? existing.content : "";
  if (!emotion && content === "") {
    deleteEntry(date);
    return;
  }
  if (existing && toEmotionKey(existing.emotion) === emotion) {
    return;
  }
  upsertEntry(date, content, emotion);
}

export function deleteEntry(date: LocalDate): void {
  db.delete(entries).where(eq(entries.date, date)).run();
}

export function readOldestEntryDate(): LocalDate | null {
  const row = db
    .select({ oldest: min(entries.date) })
    .from(entries)
    .get();
  const oldest = row?.oldest;
  return oldest && isLocalDate(oldest) ? oldest : null;
}

export function countEntries(): number {
  const row = db.select({ total: count() }).from(entries).get();
  return row?.total ?? 0;
}

export type StoredEntry = {
  date: LocalDate;
  content: string;
  emotion: EmotionKey | null;
};

export function listEntries(): StoredEntry[] {
  const rows = db
    .select({ date: entries.date, content: entries.content, emotion: entries.emotion })
    .from(entries)
    .orderBy(desc(entries.date))
    .all();
  return rows.flatMap((row) =>
    isLocalDate(row.date)
      ? [{ date: row.date, content: row.content, emotion: toEmotionKey(row.emotion) }]
      : [],
  );
}

export type BackupRow = {
  date: LocalDate;
  content: string;
  formatVersion: number;
  emotion: EmotionKey | null;
  createdAt: number;
  updatedAt: number;
};

export function listBackupRows(): BackupRow[] {
  const rows = db
    .select({
      date: entries.date,
      content: entries.content,
      formatVersion: entries.formatVersion,
      emotion: entries.emotion,
      createdAt: entries.createdAt,
      updatedAt: entries.updatedAt,
    })
    .from(entries)
    .orderBy(entries.date)
    .all();
  return rows.flatMap((row) =>
    isLocalDate(row.date) ? [{ ...row, date: row.date, emotion: toEmotionKey(row.emotion) }] : [],
  );
}

export function readExistingDates(dates: LocalDate[]): LocalDate[] {
  if (dates.length === 0) {
    return [];
  }
  const rows = db
    .select({ date: entries.date })
    .from(entries)
    .where(inArray(entries.date, dates))
    .all();
  return rows.flatMap((row) => (isLocalDate(row.date) ? [row.date] : []));
}

export function importBackupRows(rows: BackupRow[]): void {
  db.transaction((tx) => {
    for (const row of rows) {
      tx.insert(entries)
        .values({ id: uuidv7(row.createdAt), ...row })
        .onConflictDoUpdate({
          target: entries.date,
          set: {
            content: row.content,
            formatVersion: row.formatVersion,
            emotion: row.emotion,
            updatedAt: row.updatedAt,
          },
        })
        .run();
    }
  });
  notifyEntriesReplaced();
}
