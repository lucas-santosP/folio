import {
  decryptShare,
  fetchShareDocument,
  isShareId,
  type FirebaseConfig,
  type SharePayload,
} from "@folio/shared";

export type SharedDayState =
  | { kind: "loading" }
  | { kind: "invalid" }
  | { kind: "gone" }
  | { kind: "error" }
  | { kind: "ready"; payload: SharePayload };

export function readLink(location: Location): { shareId: string; key: string } | null {
  const match = /^\/s\/([A-Za-z0-9_-]+)\/?$/.exec(location.pathname);
  const shareId = match?.[1];
  const key = location.hash.replace(/^#/, "");
  if (!shareId || !isShareId(shareId) || key.length === 0) {
    return null;
  }
  return { shareId, key };
}

export async function loadSharedDay(
  config: FirebaseConfig,
  shareId: string,
  key: string,
): Promise<SharedDayState> {
  try {
    const envelope = await fetchShareDocument(config, shareId);
    if (!envelope) {
      return { kind: "gone" };
    }
    const payload = decryptShare(envelope, key);
    return payload ? { kind: "ready", payload } : { kind: "invalid" };
  } catch {
    return { kind: "error" };
  }
}
