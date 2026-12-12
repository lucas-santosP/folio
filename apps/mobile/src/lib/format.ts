import i18n from "@/i18n";

import { fromLocalDate, type LocalDate } from "./dates";

export function formatDayParts(value: LocalDate) {
  const date = fromLocalDate(value);
  const locale = i18n.language;
  return {
    dayNumber: String(date.getDate()),
    weekday: new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date),
    monthYear: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(date),
  };
}

export function formatRowDay(value: LocalDate) {
  const date = fromLocalDate(value);
  const locale = i18n.language;
  return {
    dayNumber: String(date.getDate()),
    weekdayShort: new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date),
  };
}

export function formatMonthYear(value: LocalDate): string {
  return new Intl.DateTimeFormat(i18n.language, { month: "long", year: "numeric" }).format(
    fromLocalDate(value),
  );
}

export function formatFullDate(value: LocalDate): string {
  return new Intl.DateTimeFormat(i18n.language, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fromLocalDate(value));
}
