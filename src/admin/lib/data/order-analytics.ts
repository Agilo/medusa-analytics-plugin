import type { AnalyticsDateRange } from './date-range';
import { formatAnalyticsDate } from './date-range';
import { sdk } from '../utils';
import type { OrderAnalyticsResponse } from '../../../api/admin/agilo-analytics/orders/route';
import type { DateComparison } from '../../../utils/orders';

export type { OrderAnalyticsResponse };

export async function retrieveOrderAnalytics(
  preset: string,
  date?: AnalyticsDateRange,
  comparison: DateComparison = 'previous_period',
) {
  let url = `/admin/agilo-analytics/orders?preset=${preset}&comparison=${comparison}`;
  if (date && date.from && date.to) {
    const dateFrom = formatAnalyticsDate(date.from);
    const dateTo = formatAnalyticsDate(date.to);
    url = `/admin/agilo-analytics/orders?preset=custom&date_from=${dateFrom}&date_to=${dateTo}&comparison=${comparison}`;
  }
  const orderAnalytics = await sdk.client.fetch<OrderAnalyticsResponse>(url);
  return orderAnalytics;
}
