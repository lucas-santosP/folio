import { desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { shares } from "@/db/schema";
import { isLocalDate, type LocalDate } from "@/lib/dates";

export type ShareRecord = {
  date: LocalDate;
  shareId: string;
  shareKey: string;
  entryUpdatedAt: number;
  expiresAt: number;
  createdAt: number;
  updatedAt: number;
};

function toRecord(row: typeof shares.$inferSelect): ShareRecord | null {
  return isLocalDate(row.date) ? { ...row, date: row.date } : null;
}

export function readShareRecord(date: LocalDate): ShareRecord | null {
  const row = db.select().from(shares).where(eq(shares.date, date)).get();
  return row ? toRecord(row) : null;
}

export function listShareRecords(): ShareRecord[] {
  return db
    .select()
    .from(shares)
    .orderBy(desc(shares.date))
    .all()
    .flatMap((row) => {
      const record = toRecord(row);
      return record ? [record] : [];
    });
}

export function saveShareRecord(record: ShareRecord): void {
  db.insert(shares)
    .values(record)
    .onConflictDoUpdate({
      target: shares.date,
      set: {
        shareId: record.shareId,
        shareKey: record.shareKey,
        entryUpdatedAt: record.entryUpdatedAt,
        expiresAt: record.expiresAt,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      },
    })
    .run();
}

export function deleteShareRecord(date: LocalDate): void {
  db.delete(shares).where(eq(shares.date, date)).run();
}
