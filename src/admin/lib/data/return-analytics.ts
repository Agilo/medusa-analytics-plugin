import type { AnalyticsDateRange } from './date-range';
import { formatAnalyticsDate } from './date-range';
import { sdk } from '../utils';
import type { ReturnAnalyticsResponse } from '../../../api/admin/agilo-analytics/returns/route';

export type { ReturnAnalyticsResponse };

export async function retrieveReturnAnalytics(
  preset: string,
  date?: AnalyticsDateRange,
) {
  // Same as `retrieveOrderAnalytics`, so both tabs use the same periods.
  let url = `/admin/agilo-analytics/returns?preset=${preset}`;
  if (date && date.from && date.to) {
    const dateFrom = formatAnalyticsDate(date.from);
    const dateTo = formatAnalyticsDate(date.to);
    url = `/admin/agilo-analytics/returns?preset=custom&date_from=${dateFrom}&date_to=${dateTo}`;
  }
  return sdk.client.fetch<ReturnAnalyticsResponse>(url);
}
