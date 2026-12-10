import { count, desc, eq, min } from "drizzle-orm";

import { db } from "@/db/client";
import { entries } from "@/db/schema";
import { CONTENT_FORMAT_VERSION, isEmptyContent } from "@/features/editor";
import { isLocalDate, type LocalDate } from "@/lib/dates";
import { uuidv7 } from "@/lib/uuid";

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
