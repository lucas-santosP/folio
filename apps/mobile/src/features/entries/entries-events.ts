import { useSyncExternalStore } from "react";

let revision = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readRevision(): number {
  return revision;
}

export function notifyEntriesReplaced(): void {
  revision += 1;
  for (const listener of listeners) {
    listener();
  }
}

export function useEntriesRevision(): number {
  return useSyncExternalStore(subscribe, readRevision);
}
