const LOCALE = "en-US";
const JUST_NOW_LABEL = "just now";

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;
const RELATIVE_LIMIT_DAYS = 7;

const relativeFormatter = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });
const shortDateFormatter = new Intl.DateTimeFormat(LOCALE, {
  year: "numeric",
  month: "short",
  day: "numeric",
});
const fullDateFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: "long",
  timeStyle: "short",
});

// Принимает Date, ISO-строку или число. Для пустых и неверных значений возвращает null
function parseDate(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// "just now", "5 minutes ago", "yesterday"; для дат старше недели обычная дата.
// Параметр now нужен, чтобы функцию можно было проверить на фиксированном времени
export function formatRelativeDate(value, now = new Date()) {
  const date = parseDate(value);
  if (!date) {
    return "";
  }

  // Даты из будущего (расхождение часов) тоже считаем "только что"
  const diffMs = now - date;

  if (diffMs < MS_PER_MINUTE) {
    return JUST_NOW_LABEL;
  }
  if (diffMs < MS_PER_HOUR) {
    return relativeFormatter.format(-Math.floor(diffMs / MS_PER_MINUTE), "minute");
  }
  if (diffMs < MS_PER_DAY) {
    return relativeFormatter.format(-Math.floor(diffMs / MS_PER_HOUR), "hour");
  }
  if (diffMs < RELATIVE_LIMIT_DAYS * MS_PER_DAY) {
    return relativeFormatter.format(-Math.floor(diffMs / MS_PER_DAY), "day");
  }
  return shortDateFormatter.format(date);
}

// "December 18, 2026 at 2:48 PM"
export function formatFullDate(value) {
  const date = parseDate(value);
  return date ? fullDateFormatter.format(date) : "";
}
