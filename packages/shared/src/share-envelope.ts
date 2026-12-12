import { gcm } from "@noble/ciphers/aes.js";

import { decodeBase64Url, encodeBase64Url } from "./base64url";
import type { ContentDocument } from "./content";
import { toEmotionKey, type EmotionKey } from "./emotions";

export const SHARE_ENVELOPE_VERSION = 1;
export const SHARE_KEY_BYTES = 32;
export const SHARE_IV_BYTES = 12;
export const SHARE_ID_BYTES = 16;
export const SHARE_MAX_CIPHERTEXT_CHARS = 400_000;
export const SHARE_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export type SharePayload = {
  date: string;
  content: ContentDocument;
  emotion: EmotionKey | null;
};

export type ShareEnvelope = {
  v: typeof SHARE_ENVELOPE_VERSION;
  iv: string;
  ciphertext: string;
};

export type ShareSecrets = {
  key: Uint8Array;
  iv: Uint8Array;
};

export function encryptShare(payload: SharePayload, secrets: ShareSecrets): ShareEnvelope {
  if (secrets.key.length !== SHARE_KEY_BYTES || secrets.iv.length !== SHARE_IV_BYTES) {
    throw new Error("Invalid share key or iv length");
  }
  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const ciphertext = gcm(secrets.key, secrets.iv).encrypt(plaintext);
  return {
    v: SHARE_ENVELOPE_VERSION,
    iv: encodeBase64Url(secrets.iv),
    ciphertext: encodeBase64Url(ciphertext),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function decryptShare(envelope: ShareEnvelope, keyText: string): SharePayload | null {
  const key = decodeBase64Url(keyText);
  const iv = decodeBase64Url(envelope.iv);
  const ciphertext = decodeBase64Url(envelope.ciphertext);
  if (
    envelope.v !== SHARE_ENVELOPE_VERSION ||
    !key ||
    key.length !== SHARE_KEY_BYTES ||
    !iv ||
    iv.length !== SHARE_IV_BYTES ||
    !ciphertext
  ) {
    return null;
  }
  try {
    const plaintext = gcm(key, iv).decrypt(ciphertext);
    const data: unknown = JSON.parse(new TextDecoder().decode(plaintext));
    if (!isRecord(data) || typeof data.date !== "string" || !isRecord(data.content)) {
      return null;
    }
    const content = data.content as ContentDocument;
    if (content.type !== "doc" || !Array.isArray(content.content)) {
      return null;
    }
    return { date: data.date, content, emotion: toEmotionKey(data.emotion) };
  } catch {
    return null;
  }
}

export function shareUrl(baseUrl: string, shareId: string, key: Uint8Array): string {
  return `${baseUrl.replace(/\/+$/, "")}/s/${shareId}#${encodeBase64Url(key)}`;
}

export function isShareId(value: string): boolean {
  const bytes = decodeBase64Url(value);
  return bytes !== null && bytes.length === SHARE_ID_BYTES;
}
