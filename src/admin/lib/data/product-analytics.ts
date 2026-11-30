import { DateRange } from 'react-day-picker';
import { formatDateOnly } from '../../../utils/dates';
import { sdk } from '../utils';
import type { ProductAnalyticsResponse } from '../../../api/admin/agilo-analytics/products/route';

export async function retrieveProductAnalytics(date: DateRange | undefined) {
  if (!date || !date.from || !date?.to) {
    return undefined;
  }
  const dateFrom = formatDateOnly(date.from);
  const dateTo = formatDateOnly(date.to);
  const productAnalytics = await sdk.client.fetch<ProductAnalyticsResponse>(
    `/admin/agilo-analytics/products?date_from=${dateFrom}&date_to=${dateTo}`,
  );
  return productAnalytics;
}
