import type { AnalyticsDateRange } from './date-range';
import { formatAnalyticsDate } from './date-range';
import { sdk } from '../utils';
import type { OrderAnalyticsResponse } from '../../../api/admin/agilo-analytics/orders/route';

export type { OrderAnalyticsResponse };

export async function retrieveOrderAnalytics(
  preset: string,
  date?: AnalyticsDateRange,
) {
  let url = `/admin/agilo-analytics/orders?preset=${preset}`;
  if (date && date.from && date.to) {
    const dateFrom = formatAnalyticsDate(date.from);
    const dateTo = formatAnalyticsDate(date.to);
    url = `/admin/agilo-analytics/orders?preset=custom&date_from=${dateFrom}&date_to=${dateTo}`;
  }
  const orderAnalytics = await sdk.client.fetch<OrderAnalyticsResponse>(url);
  return orderAnalytics;
}
