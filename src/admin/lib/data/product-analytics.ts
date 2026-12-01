import type { AnalyticsDateRange } from './date-range';
import { formatAnalyticsDate } from './date-range';
import { sdk } from '../utils';
import type { ProductAnalyticsResponse } from '../../../api/admin/agilo-analytics/products/route';

export async function retrieveProductAnalytics(
  date: AnalyticsDateRange | undefined,
) {
  if (!date || !date.from || !date?.to) {
    return undefined;
  }
  const dateFrom = formatAnalyticsDate(date.from);
  const dateTo = formatAnalyticsDate(date.to);
  const productAnalytics = await sdk.client.fetch<ProductAnalyticsResponse>(
    `/admin/agilo-analytics/products?date_from=${dateFrom}&date_to=${dateTo}`,
  );
  return productAnalytics;
}
