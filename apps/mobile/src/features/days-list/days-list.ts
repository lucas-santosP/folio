import { entrySummary } from "@/features/editor";
import { listEntries, readEarliestReachableDay } from "@/features/entries";
import { addDays, compareLocalDates, today, type LocalDate } from "@/lib/dates";
import type { EmotionKey } from "@/lib/emotions";

export type DaysListItem =
  | { type: "month"; key: string; month: LocalDate }
  | {
      type: "day";
      key: string;
      date: LocalDate;
      isToday: boolean;
      title: string;
      preview: string;
      emotion: EmotionKey | null;
    }
  | { type: "emptyDay"; key: string; date: LocalDate; isToday: boolean };

export type DaysList = {
  items: DaysListItem[];
  stickyHeaderIndices: number[];
};

function monthKey(date: LocalDate): string {
  return date.slice(0, 7);
}

export function buildDaysList(): DaysList {
  const latest = today();
  const earliest = readEarliestReachableDay();
  const summaries = new Map(
    listEntries().map(
      (entry) => [entry.date, { ...entrySummary(entry.content), emotion: entry.emotion }] as const,
    ),
  );
  const items: DaysListItem[] = [];
  const stickyHeaderIndices: number[] = [];
  let currentMonth = "";

  for (let day = latest; compareLocalDates(day, earliest) >= 0; day = addDays(day, -1)) {
    if (monthKey(day) !== currentMonth) {
      currentMonth = monthKey(day);
      stickyHeaderIndices.push(items.length);
      items.push({ type: "month", key: `month-${currentMonth}`, month: day });
    }
    const summary = summaries.get(day);
    const isToday = day === latest;
    if (summary) {
      items.push({ type: "day", key: day, date: day, isToday, ...summary });
    } else {
      items.push({ type: "emptyDay", key: day, date: day, isToday });
    }
  }

  return { items, stickyHeaderIndices };
}
