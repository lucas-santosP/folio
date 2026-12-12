import type { LocalDate } from "@/lib/dates";

type JournalDateHandler = (date: LocalDate) => Promise<boolean>;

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
  const accepted = await handler(date);
  if (!accepted) {
    return false;
  }
  await nextFrame();
  await nextFrame();
  return true;
}
