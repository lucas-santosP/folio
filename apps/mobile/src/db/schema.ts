import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const entries = sqliteTable("entries", {
  id: text("id").primaryKey(),
  date: text("date").notNull().unique(),
  content: text("content").notNull(),
  formatVersion: integer("format_version").notNull().default(1),
  emotion: text("emotion"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export type EntryRow = typeof entries.$inferSelect;
export type NewEntryRow = typeof entries.$inferInsert;

export const shares = sqliteTable("shares", {
  date: text("date").primaryKey(),
  shareId: text("share_id").notNull().unique(),
  shareKey: text("share_key").notNull(),
  entryUpdatedAt: integer("entry_updated_at").notNull(),
  expiresAt: integer("expires_at").notNull().default(0),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export type ShareRow = typeof shares.$inferSelect;
