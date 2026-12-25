const pad = (value: number) => String(value).padStart(2, '0');

export const toLocalDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const toLocalTime = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export function parseLocalDate(localDate: string) {
  const [year, month, day] = localDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function parseLocalTime(localTime: string) {
  const [hours, minutes] = localTime.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function formatShortDate(localDate: string) {
  const [, month, day] = localDate.split('-');
  return `${day}/${month}`;
}

// Date-only strings are parsed as UTC, so that daylight saving changes do not shift the result.
export function daysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

export function formatLongDate(localDate: string, locale: string) {
  const text = parseLocalDate(localDate).toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function toDate(localDate: string, localTime: string) {
  const [hours, minutes] = localTime.split(':').map(Number);
  const date = parseLocalDate(localDate);
  date.setHours(hours, minutes);
  return date;
}

export function addDays(localDate: string, days: number) {
  const date = parseLocalDate(localDate);
  date.setDate(date.getDate() + days);
  return toLocalDate(date);
}
