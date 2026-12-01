import { z } from 'zod';
import {
  addUtcDays,
  differenceInUtcDays,
  endOfUtcMonth,
  formatDateOnly,
  isDateOnly,
  parseDateOnly,
  startOfUtcDay,
  startOfUtcMonth,
} from './dates';

type DateRange = { start: Date; end: Date };

export const dateOnlySchema = z
  .string()
  .refine(isDateOnly, { message: 'Expected a date in yyyy-MM-dd format' });

const isOrderedDateRange = (range: { date_from: string; date_to: string }) =>
  range.date_from <= range.date_to;

const customDateRangeQuerySchema = z
  .object({
    date_from: dateOnlySchema,
    date_to: dateOnlySchema,
  })
  .refine(isOrderedDateRange, {
    message: 'date_from must be on or before date_to',
    path: ['date_to'],
  });

export const dateOnlyRangeSchema = customDateRangeQuerySchema;

const adminOrdersListPresetSchema = z.discriminatedUnion('preset', [
  z.object({
    preset: z.literal('custom'),
    date_from: dateOnlySchema,
    date_to: dateOnlySchema,
  }),
  z.object({
    preset: z.literal('this-month'),
  }),
  z.object({
    preset: z.literal('last-month'),
  }),
  z.object({
    preset: z.literal('last-3-months'),
  }),
]);

export const adminOrdersListQuerySchema = adminOrdersListPresetSchema.refine(
  (query) => query.preset !== 'custom' || isOrderedDateRange(query),
  {
    message: 'date_from must be on or before date_to',
    path: ['date_to'],
  },
);

/** Uses `issues`, which exists in zod v3 and v4 (`errors` was removed in v4). */
export function formatZodIssues(error: {
  issues: { message: string }[];
}): string {
  return error.issues.map((issue) => issue.message).join(', ');
}

export function getPercentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Number((((current - previous) / previous) * 100).toFixed(2));
}

/**
 * Preset functions to calculate current and previous date ranges, as UTC
 * calendar days.
 * @param query Query object containing optional date_from, date_to, and preset name.
 * @returns Object with current date range, previous date range, and number of days in current range.
 */
export const calculateDateRangeMethod: Record<
  'custom' | 'this-month' | 'last-month' | 'last-3-months',
  (query: { date_from?: string; date_to?: string; preset: string }) => {
    current: DateRange;
    previous: DateRange;
    days: number;
  }
> = {
  custom: (query) => {
    if (!query.date_from || !query.date_to) {
      throw new Error('No date range provided');
    }

    const start = parseDateOnly(query.date_from);
    const end = parseDateOnly(query.date_to);
    if (!start || !end) {
      throw new Error('Invalid date range');
    }

    const days = differenceInUtcDays(end, start) + 1;
    const prevEnd = addUtcDays(start, -1);
    const prevStart = addUtcDays(prevEnd, -(days - 1));

    return {
      current: { start, end },
      previous: { start: prevStart, end: prevEnd },
      days,
    };
  },

  'this-month': () => {
    const now = new Date();
    const start = startOfUtcMonth(now);
    const end = startOfUtcDay(now);
    const days = differenceInUtcDays(end, start) + 1;
    const previousEnd = addUtcDays(start, -1);
    const previousStart = addUtcDays(previousEnd, -(days - 1));

    return {
      current: { start, end },
      previous: { start: previousStart, end: previousEnd },
      days,
    };
  },

  'last-month': () => {
    const now = new Date();
    const start = startOfUtcMonth(now, -1);
    const end = endOfUtcMonth(now, -1);
    const days = differenceInUtcDays(end, start) + 1;
    const previousEnd = addUtcDays(start, -1);
    const previousStart = addUtcDays(previousEnd, -(days - 1));

    return {
      current: { start, end },
      previous: { start: previousStart, end: previousEnd },
      days,
    };
  },

  'last-3-months': () => {
    const now = new Date();
    const start = startOfUtcMonth(now, -3);
    const end = endOfUtcMonth(now, -1);
    const days = differenceInUtcDays(end, start) + 1;
    const previousEnd = addUtcDays(start, -1);
    const previousStart = addUtcDays(previousEnd, -(days - 1));

    return {
      current: { start, end },
      previous: { start: previousStart, end: previousEnd },
      days,
    };
  },
};

function formatDayMonth(date: Date) {
  return `${date.getUTCDate()}.${date.getUTCMonth() + 1}`;
}

function formatWeekKey(weekStart: Date, weekEnd: Date) {
  if (weekStart.getUTCMonth() !== weekEnd.getUTCMonth()) {
    return `${formatDayMonth(weekStart)}-${formatDayMonth(weekEnd)}`;
  }
  if (weekStart.getUTCDate() === weekEnd.getUTCDate()) {
    return formatDayMonth(weekStart);
  }
  return `${weekStart.getUTCDate()}.-${formatDayMonth(weekEnd)}`;
}

function eachWeek(start: Date, end: Date) {
  const weeks: { weekStart: Date; weekEnd: Date }[] = [];
  let weekStart = startOfUtcDay(start);
  const last = startOfUtcDay(end);
  while (weekStart <= last) {
    const sixDaysLater = addUtcDays(weekStart, 6);
    const weekEnd = sixDaysLater > last ? last : sixDaysLater;
    weeks.push({ weekStart, weekEnd });
    weekStart = addUtcDays(weekEnd, 1);
  }
  return weeks;
}

/**
 * Returns a formatted key representing the week range in which a given date falls,
 * based on a provided overall date range. Days are UTC calendar days.
 *
 * @param date The date to check.
 * @param dateFrom The start date of the overall range (`yyyy-MM-dd`).
 * @param dateTo The end date of the overall range (`yyyy-MM-dd`).
 * @returns A string key in the format 'd.-d.M' or 'd.M-d.M', or 'yyyy-MM-dd' if the date is outside the range.
 */
export function getWeekRangeKeyForDate(
  date: Date,
  dateFrom: string,
  dateTo: string,
): string {
  const targetDate = startOfUtcDay(date);
  const start = parseDateOnly(dateFrom);
  const end = parseDateOnly(dateTo);

  if (start && end) {
    for (const { weekStart, weekEnd } of eachWeek(start, end)) {
      if (targetDate >= weekStart && targetDate <= weekEnd) {
        return formatWeekKey(weekStart, weekEnd);
      }
    }
  }

  return formatDateOnly(targetDate);
}

/**
 * Generates a list of week range keys (formatted as 'd.-d.M' or 'd.M-d.M') between the given start and end dates.
 *
 * @param start The start date of the overall range (UTC calendar day).
 * @param end The end date of the overall range (UTC calendar day).
 * @returns An array of strings representing week ranges.
 */
export function getAllWeekRangeKeys(start: Date, end: Date): string[] {
  return eachWeek(start, end).map(({ weekStart, weekEnd }) =>
    formatWeekKey(weekStart, weekEnd),
  );
}

/**
 * Generates a grouping key for a given date depending on the selected grouping mode (day, week, or month).
 * The date's UTC calendar day is used.
 *
 * @param date The date for which to generate the key.
 * @param groupBy Grouping mode: 'day', 'week', or 'month'.
 * @param dateFrom Optional start date of the range (required for 'week' grouping).
 * @param dateTo Optional end date of the range (required for 'week' grouping).
 * @returns A string key used for grouping data.
 */
export function getDateGroupingKey(
  date: Date,
  groupBy: 'day' | 'week' | 'month',
  dateFrom?: string,
  dateTo?: string,
) {
  if (groupBy === 'month') {
    return formatDateOnly(date).slice(0, 7);
  }
  if (groupBy === 'week' && dateFrom && dateTo) {
    return getWeekRangeKeyForDate(date, dateFrom, dateTo);
  }
  return formatDateOnly(date);
}

/**
 * Generates a list of grouping keys for all periods between two dates, depending on the selected grouping mode.
 *
 * @param groupBy Grouping mode: 'day', 'week', or 'month'.
 * @param dateFrom Start date of the range (`yyyy-MM-dd`).
 * @param dateTo End date of the range (`yyyy-MM-dd`).
 * @returns An array of strings representing keys for each grouped period.
 */
export function getAllDateGroupingKeys(
  groupBy: 'day' | 'week' | 'month',
  dateFrom: string,
  dateTo: string,
): string[] {
  const start = parseDateOnly(dateFrom);
  const end = parseDateOnly(dateTo);
  if (!start || !end) return [];

  if (groupBy === 'day') {
    const keys: string[] = [];
    for (let day = start; day <= end; day = addUtcDays(day, 1)) {
      keys.push(formatDateOnly(day));
    }
    return keys;
  }

  if (groupBy === 'month') {
    const keys: string[] = [];
    for (
      let month = startOfUtcMonth(start);
      month <= end;
      month = startOfUtcMonth(month, 1)
    ) {
      keys.push(formatDateOnly(month).slice(0, 7));
    }
    return keys;
  }

  return getAllWeekRangeKeys(start, end);
}
