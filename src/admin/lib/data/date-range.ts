import type { CalendarDate } from '@internationalized/date';
import { formatDateOnly } from '../../../utils/dates';

/**
 * CalendarDate is used by the analytics page; Date is used by the widget
 * intervals, whose values are UTC-midnight calendar days.
 */
export type AnalyticsDateValue = CalendarDate | Date;

export type CalendarDateRange = {
  from?: CalendarDate;
  to?: CalendarDate;
};

export type AnalyticsDateRange = {
  from?: AnalyticsDateValue;
  to?: AnalyticsDateValue;
};

export function formatAnalyticsDate(value: AnalyticsDateValue): string {
  return value instanceof Date ? formatDateOnly(value) : value.toString();
}
