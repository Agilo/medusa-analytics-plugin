import { DateRange } from 'react-day-picker';
import { formatDateOnly } from '../../../utils/dates';
import { sdk } from '../utils';
import type { CustomerAnalyticsResponse } from '../../../api/admin/agilo-analytics/customers/route';

export async function retrieveCustomersAnalytics(date: DateRange | undefined) {
  if (!date || !date.from || !date?.to) {
    return undefined;
  }
  const dateFrom = formatDateOnly(date.from);
  const dateTo = formatDateOnly(date.to);
  const customersAnalytics = await sdk.client.fetch<CustomerAnalyticsResponse>(
    `/admin/agilo-analytics/customers?date_from=${dateFrom}&date_to=${dateTo}`,
  );
  return customersAnalytics;
}
