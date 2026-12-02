import type { AnalyticsDateRange } from './date-range';
import { formatAnalyticsDate } from './date-range';
import { sdk } from '../utils';
import type { ReturnAnalyticsResponse } from '../../../api/admin/agilo-analytics/returns/route';
import type { DateComparison } from '../../../utils/orders';

export type { ReturnAnalyticsResponse };

export async function retrieveReturnAnalytics(
  preset: string,
  date?: AnalyticsDateRange,
  comparison: DateComparison = 'previous_period',
) {
  // Same as `retrieveOrderAnalytics`, so both tabs use the same periods.
  let url = `/admin/agilo-analytics/returns?preset=${preset}&comparison=${comparison}`;
  if (date && date.from && date.to) {
    const dateFrom = formatAnalyticsDate(date.from);
    const dateTo = formatAnalyticsDate(date.to);
    url = `/admin/agilo-analytics/returns?preset=custom&date_from=${dateFrom}&date_to=${dateTo}&comparison=${comparison}`;
  }
  return sdk.client.fetch<ReturnAnalyticsResponse>(url);
}
