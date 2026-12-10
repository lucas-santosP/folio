import type { LocalDate } from "@/lib/dates";

type JournalDateHandler = (date: LocalDate) => Promise<void>;

let handler: JournalDateHandler | null = null;

export function registerJournalDateHandler(next: JournalDateHandler | null): void {
  handler = next;
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export async function showDayInJournal(date: LocalDate): Promise<boolean> {
  if (!handler) {
    return false;
  }
  await handler(date);
  await nextFrame();
  await nextFrame();
  return true;
}
