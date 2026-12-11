import { devSeed } from "@/features/editor";
import { addDays, today } from "@/lib/dates";
import { storage, storageKeys } from "@/lib/storage";

import { countEntries, saveEntryContent } from "./repository";

export function seedDevEntries(): void {
  if (!__DEV__ || storage.getBoolean(storageKeys.devSeeded)) {
    return;
  }
  storage.set(storageKeys.devSeeded, true);
  if (countEntries() > 0) {
    return;
  }
  const currentDay = today();
  saveEntryContent(currentDay, devSeed(0));
  saveEntryContent(addDays(currentDay, -1), devSeed(1));
}
