export type LocalDate = string & { readonly __brand: "LocalDate" };

export const BACKFILL_DAYS = 2;

const LOCAL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function isLocalDate(value: string): value is LocalDate {
  return LOCAL_DATE_PATTERN.test(value) && toLocalDate(fromLocalDate(value as LocalDate)) === value;
}

export function toLocalDate(date: Date): LocalDate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` as LocalDate;
}

export function fromLocalDate(value: LocalDate): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
}

export function today(): LocalDate {
  return toLocalDate(new Date());
}

export function addDays(value: LocalDate, amount: number): LocalDate {
  const date = fromLocalDate(value);
  date.setDate(date.getDate() + amount);
  return toLocalDate(date);
}

export function compareLocalDates(left: LocalDate, right: LocalDate): number {
  if (left === right) {
    return 0;
  }
  return left < right ? -1 : 1;
}

export function daysBetween(from: LocalDate, to: LocalDate): number {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const start = fromLocalDate(from);
  const end = fromLocalDate(to);
  const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((utcEnd - utcStart) / millisecondsPerDay);
}

export function earliestReachableDay(
  firstOpenDate: LocalDate,
  oldestEntryDate: LocalDate | null,
): LocalDate {
  const backfilled = addDays(firstOpenDate, -BACKFILL_DAYS);
  if (oldestEntryDate && compareLocalDates(oldestEntryDate, backfilled) < 0) {
    return oldestEntryDate;
  }
  return backfilled;
}

const EPOCH_DAY = "1970-01-01" as LocalDate;

export function dayIndex(value: LocalDate): number {
  return daysBetween(EPOCH_DAY, value);
}
