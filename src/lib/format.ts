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
