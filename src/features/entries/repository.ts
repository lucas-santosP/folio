import { count, desc, eq, inArray, min } from "drizzle-orm";

import { db } from "@/db/client";
import { entries } from "@/db/schema";
import { CONTENT_FORMAT_VERSION, isEmptyContent } from "@/features/editor";
import { isLocalDate, type LocalDate } from "@/lib/dates";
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

export function saveEntryContent(date: LocalDate, content: string): void {
  if (isEmptyContent(content)) {
    deleteEntry(date);
    return;
  }
  const existing = db
    .select({ content: entries.content })
    .from(entries)
    .where(eq(entries.date, date))
    .get();
  if (existing?.content === content) {
    return;
  }
  const now = Date.now();
  db.insert(entries)
    .values({
      id: uuidv7(now),
      date,
      content,
      formatVersion: CONTENT_FORMAT_VERSION,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: entries.date,
      set: { content, formatVersion: CONTENT_FORMAT_VERSION, updatedAt: now },
    })
    .run();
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
};

export function listEntries(): StoredEntry[] {
  const rows = db
    .select({ date: entries.date, content: entries.content })
    .from(entries)
    .orderBy(desc(entries.date))
    .all();
  return rows.flatMap((row) =>
    isLocalDate(row.date) ? [{ date: row.date, content: row.content }] : [],
  );
}

export type BackupRow = {
  date: LocalDate;
  content: string;
  formatVersion: number;
  createdAt: number;
  updatedAt: number;
};

export function listBackupRows(): BackupRow[] {
  const rows = db
    .select({
      date: entries.date,
      content: entries.content,
      formatVersion: entries.formatVersion,
      createdAt: entries.createdAt,
      updatedAt: entries.updatedAt,
    })
    .from(entries)
    .orderBy(entries.date)
    .all();
  return rows.flatMap((row) => (isLocalDate(row.date) ? [{ ...row, date: row.date }] : []));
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
            updatedAt: row.updatedAt,
          },
        })
        .run();
    }
  });
  notifyEntriesReplaced();
}
