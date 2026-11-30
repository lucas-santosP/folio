import { earliestReachableDay, type LocalDate } from "@/lib/dates";

import { ensureFirstOpenDate } from "./first-open";
import { readOldestEntryDate } from "./repository";

export function readEarliestReachableDay(): LocalDate {
  return earliestReachableDay(ensureFirstOpenDate(), readOldestEntryDate());
}
