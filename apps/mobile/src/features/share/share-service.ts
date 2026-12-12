import {
  SHARE_ID_BYTES,
  SHARE_IV_BYTES,
  SHARE_KEY_BYTES,
  SHARE_LIFETIME_MS,
  ShareApiError,
  createShareDocument,
  decodeBase64Url,
  deleteShareDocument,
  encodeBase64Url,
  fetchShareDocument,
  encryptShare,
  shareUrl,
  updateShareDocument,
  type SharePayload,
} from "@folio/shared";
import { getRandomBytes } from "expo-crypto";

import { isEmptyContent, parseContent } from "@/features/editor";
import { readDayRecord } from "@/features/entries";
import type { LocalDate } from "@/lib/dates";

import { readShareConfig, type ShareConfig } from "./share-config";
import { notifySharesChanged } from "./share-events";
import {
  deleteShareRecord,
  listShareRecords,
  readShareRecord,
  saveShareRecord,
  type ShareRecord,
} from "./share-repository";
import { ensureSession } from "./share-session";

export type DayShare = {
  record: ShareRecord;
  url: string;
  outdated: boolean;
};

const EXPIRY_CLOCK_MARGIN_MS = 15 * 60 * 1000;

function isExpired(record: ShareRecord, now: number = Date.now()): boolean {
  return record.expiresAt <= now;
}

export class NothingToShareError extends Error {}

function requireConfig(): ShareConfig {
  const config = readShareConfig();
  if (!config) {
    throw new Error("Sharing is not configured");
  }
  return config;
}

function payloadFor(date: LocalDate): { payload: SharePayload; entryUpdatedAt: number } {
  const record = readDayRecord(date);
  if ((isEmptyContent(record.content) && !record.emotion) || record.updatedAt === null) {
    throw new NothingToShareError();
  }
  return {
    payload: { date, content: parseContent(record.content), emotion: record.emotion },
    entryUpdatedAt: record.updatedAt,
  };
}

function toDayShare(config: ShareConfig, record: ShareRecord): DayShare {
  const key = decodeBase64Url(record.shareKey) ?? new Uint8Array();
  const current = readDayRecord(record.date).updatedAt;
  return {
    record,
    url: shareUrl(config.baseUrl, record.shareId, key),
    outdated: current !== null && current !== record.entryUpdatedAt,
  };
}

export function readDayShare(date: LocalDate): DayShare | null {
  const config = readShareConfig();
  const record = readShareRecord(date);
  return config && record && !isExpired(record) ? toDayShare(config, record) : null;
}

export function listDayShares(): DayShare[] {
  const config = readShareConfig();
  if (!config) {
    return [];
  }
  return listShareRecords()
    .filter((record) => !isExpired(record))
    .map((record) => toDayShare(config, record));
}

export async function pruneExpiredShares(): Promise<void> {
  const config = readShareConfig();
  const expired = config ? listShareRecords().filter((record) => isExpired(record)) : [];
  if (!config || expired.length === 0) {
    return;
  }
  for (const record of expired) {
    deleteShareRecord(record.date);
  }
  notifySharesChanged();
  try {
    const session = await ensureSession(config);
    await Promise.allSettled(
      expired.map((record) => deleteShareDocument(config.firebase, session, record.shareId)),
    );
  } catch {
    return;
  }
}

export async function shareDay(date: LocalDate): Promise<DayShare> {
  const config = requireConfig();
  const { payload, entryUpdatedAt } = payloadFor(date);
  const key = getRandomBytes(SHARE_KEY_BYTES);
  const shareId = encodeBase64Url(getRandomBytes(SHARE_ID_BYTES));
  const envelope = encryptShare(payload, { key, iv: getRandomBytes(SHARE_IV_BYTES) });
  const session = await ensureSession(config);
  const expiresAt = Date.now() + SHARE_LIFETIME_MS - EXPIRY_CLOCK_MARGIN_MS;
  await createShareDocument(config.firebase, session, shareId, envelope, new Date(expiresAt));
  const now = Date.now();
  const record: ShareRecord = {
    date,
    shareId,
    shareKey: encodeBase64Url(key),
    entryUpdatedAt,
    expiresAt,
    createdAt: now,
    updatedAt: now,
  };
  saveShareRecord(record);
  notifySharesChanged();
  return toDayShare(config, record);
}

export async function refreshDayShare(date: LocalDate): Promise<DayShare> {
  const config = requireConfig();
  const record = readShareRecord(date);
  const key = record ? decodeBase64Url(record.shareKey) : null;
  if (!record || !key || isExpired(record)) {
    return shareDay(date);
  }
  const { payload, entryUpdatedAt } = payloadFor(date);
  const envelope = encryptShare(payload, { key, iv: getRandomBytes(SHARE_IV_BYTES) });
  const session = await ensureSession(config);
  await updateShareDocument(config.firebase, session, record.shareId, envelope);
  const next = { ...record, entryUpdatedAt, updatedAt: Date.now() };
  saveShareRecord(next);
  notifySharesChanged();
  return toDayShare(config, next);
}

export async function stopSharingDay(date: LocalDate): Promise<void> {
  const config = requireConfig();
  const record = readShareRecord(date);
  if (!record) {
    return;
  }
  const session = await ensureSession(config);
  try {
    await deleteShareDocument(config.firebase, session, record.shareId);
  } catch (error) {
    const gone =
      error instanceof ShareApiError &&
      (error.status === 404 ||
        (error.status === 403 &&
          (await fetchShareDocument(config.firebase, record.shareId)) === null));
    if (!gone) {
      throw error;
    }
  }
  deleteShareRecord(date);
  notifySharesChanged();
}
