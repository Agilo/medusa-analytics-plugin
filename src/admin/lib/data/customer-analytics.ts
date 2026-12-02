import type { AnalyticsDateRange } from './date-range';
import { formatAnalyticsDate } from './date-range';
import { sdk } from '../utils';
import type { CustomerAnalyticsResponse } from '../../../api/admin/agilo-analytics/customers/route';
import type { DateComparison } from '../../../utils/orders';

export async function retrieveCustomersAnalytics(
  date: AnalyticsDateRange | undefined,
  comparison: DateComparison = 'previous_period',
) {
  if (!date || !date.from || !date?.to) {
    return undefined;
  }
  const dateFrom = formatAnalyticsDate(date.from);
  const dateTo = formatAnalyticsDate(date.to);
  const customersAnalytics = await sdk.client.fetch<CustomerAnalyticsResponse>(
    `/admin/agilo-analytics/customers?date_from=${dateFrom}&date_to=${dateTo}&comparison=${comparison}`,
  );
  return customersAnalytics;
}
