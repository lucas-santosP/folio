import { isLocalDate, today, type LocalDate } from "@/lib/dates";
import { storage, storageKeys } from "@/lib/storage";

export function ensureFirstOpenDate(): LocalDate {
  const stored = storage.getString(storageKeys.firstOpenDate);
  if (stored && isLocalDate(stored)) {
    return stored;
  }
  const value = today();
  storage.set(storageKeys.firstOpenDate, value);
  return value;
}
