import { useQuery } from '@tanstack/react-query';
import type { UseQueryOptions } from '@tanstack/react-query';
import type { AnalyticsDateRange } from '../lib/data/date-range';
import type { DateComparison } from '../../utils/orders';
import { retrieveCustomersAnalytics } from '../lib/data/customer-analytics';
import type { CustomerAnalyticsResponse } from '../../api/admin/agilo-analytics/customers/route';

export const useCustomerAnalytics = (
  query: AnalyticsDateRange | undefined,
  comparison: DateComparison = 'previous_period',
  options?: Omit<
    UseQueryOptions<CustomerAnalyticsResponse | undefined, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery({
    queryKey: ['customer-analytics', JSON.stringify(query), comparison],
    queryFn: async () => {
      const data = await retrieveCustomersAnalytics(query, comparison);
      return data;
    },
    ...options,
  });
};
