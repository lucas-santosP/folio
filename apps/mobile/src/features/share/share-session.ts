import {
  ShareApiError,
  refreshSession,
  signUpAnonymously,
  type AnonymousSession,
} from "@folio/shared";

import { storage, storageKeys } from "@/lib/storage";

import type { ShareConfig } from "./share-config";

function readStoredSession(): AnonymousSession | null {
  const raw = storage.getString(storageKeys.shareSession);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<AnonymousSession>;
    if (
      typeof parsed.uid === "string" &&
      typeof parsed.idToken === "string" &&
      typeof parsed.refreshToken === "string" &&
      typeof parsed.expiresAt === "number"
    ) {
      return parsed as AnonymousSession;
    }
  } catch {
    return null;
  }
  return null;
}

async function refreshOrReplace(
  config: ShareConfig,
  stored: AnonymousSession,
): Promise<AnonymousSession> {
  try {
    return await refreshSession(config.firebase, stored);
  } catch (error) {
    if (error instanceof ShareApiError && error.status === 400) {
      return signUpAnonymously(config.firebase);
    }
    throw error;
  }
}

export async function ensureSession(config: ShareConfig): Promise<AnonymousSession> {
  const stored = readStoredSession();
  const session = stored
    ? await refreshOrReplace(config, stored)
    : await signUpAnonymously(config.firebase);
  if (session !== stored) {
    storage.set(storageKeys.shareSession, JSON.stringify(session));
  }
  return session;
}
