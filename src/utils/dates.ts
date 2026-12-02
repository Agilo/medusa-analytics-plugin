/**
 * Date-only (`yyyy-MM-dd`) values are UTC calendar days, held as a `Date` at
 * UTC midnight, matching the API's `T00:00:00Z`–`T23:59:59.999Z` filters.
 * Dependency-free, so the admin can import it too.
 */

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function utcDate(year: number, monthIndex: number, day: number): Date {
  const date = new Date(Date.UTC(year, monthIndex, day));
  // `Date.UTC` maps years 0–99 to 1900–1999.
  if (year >= 0 && year < 100) {
    date.setUTCFullYear(date.getUTCFullYear() - 1900);
  }
  return date;
}

export function parseDateOnly(value: string): Date | null {
  const match = DATE_ONLY_REGEX.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = utcDate(year, monthIndex, day);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== monthIndex ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isDateOnly(value: string): boolean {
  return parseDateOnly(value) !== null;
}

export function formatDateOnly(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function startOfUtcDay(date: Date): Date {
  return utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function utcToday(now: Date = new Date()): Date {
  return startOfUtcDay(now);
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(startOfUtcDay(date).getTime() + days * DAY_MS);
}

export function startOfUtcMonth(date: Date, monthOffset = 0): Date {
  return utcDate(date.getUTCFullYear(), date.getUTCMonth() + monthOffset, 1);
}

export function startOfUtcYear(date: Date, yearOffset = 0): Date {
  return utcDate(date.getUTCFullYear() + yearOffset, 0, 1);
}

export function startOfUtcQuarter(date: Date, quarterOffset = 0): Date {
  const quarterStartMonth = Math.floor(date.getUTCMonth() / 3) * 3;
  return utcDate(
    date.getUTCFullYear(),
    quarterStartMonth + quarterOffset * 3,
    1,
  );
}

export function addUtcYears(date: Date, years: number): Date {
  const year = date.getUTCFullYear() + years;
  const month = date.getUTCMonth();
  const lastDayOfMonth = utcDate(year, month + 1, 0).getUTCDate();
  return utcDate(year, month, Math.min(date.getUTCDate(), lastDayOfMonth));
}

export function endOfUtcMonth(date: Date, monthOffset = 0): Date {
  return utcDate(
    date.getUTCFullYear(),
    date.getUTCMonth() + monthOffset + 1,
    0,
  );
}

export function differenceInUtcDays(end: Date, start: Date): number {
  return Math.round(
    (startOfUtcDay(end).getTime() - startOfUtcDay(start).getTime()) / DAY_MS,
  );
}
