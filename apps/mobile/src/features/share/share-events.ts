import { useSyncExternalStore } from "react";

let revision = 0;
const listeners = new Set<() => void>();

export function notifySharesChanged(): void {
  revision += 1;
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getRevision(): number {
  return revision;
}

export function useSharesRevision(): number {
  return useSyncExternalStore(subscribe, getRevision);
}
