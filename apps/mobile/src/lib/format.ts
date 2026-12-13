import i18n from "@/i18n";

import { fromLocalDate, type LocalDate } from "./dates";

function capitalizeFirst(value: string, locale: string): string {
  const [first = "", ...rest] = Array.from(value);
  return first.toLocaleUpperCase(locale) + rest.join("");
}

function formatCapitalized(date: Date, options: Intl.DateTimeFormatOptions): string {
  const locale = i18n.language;
  return capitalizeFirst(new Intl.DateTimeFormat(locale, options).format(date), locale);
}

export function formatDayParts(value: LocalDate) {
  const date = fromLocalDate(value);
  return {
    dayNumber: String(date.getDate()),
    weekday: formatCapitalized(date, { weekday: "long" }),
    monthYear: formatCapitalized(date, { month: "long", year: "numeric" }),
  };
}

export function formatRowDay(value: LocalDate) {
  const date = fromLocalDate(value);
  return {
    dayNumber: String(date.getDate()),
    weekdayShort: formatCapitalized(date, { weekday: "short" }),
  };
}

export function formatMonthYear(value: LocalDate): string {
  return formatCapitalized(fromLocalDate(value), { month: "long", year: "numeric" });
}

const fullDateOptions: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
};

export function formatFullDate(value: LocalDate): string {
  return new Intl.DateTimeFormat(i18n.language, fullDateOptions).format(fromLocalDate(value));
}

export function formatFullDateTitle(value: LocalDate): string {
  return formatCapitalized(fromLocalDate(value), fullDateOptions);
}

export function formatTimeOfDay(hour: number, minute: number): string {
  return new Intl.DateTimeFormat(i18n.language, { hour: "numeric", minute: "2-digit" }).format(
    new Date(2000, 0, 1, hour, minute),
  );
}
