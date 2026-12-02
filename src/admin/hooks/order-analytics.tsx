import { useQuery } from '@tanstack/react-query';
import type { UseQueryOptions } from '@tanstack/react-query';
import type { AnalyticsDateRange } from '../lib/data/date-range';
import type { DateComparison } from '../../utils/orders';
import {
  OrderAnalyticsResponse,
  retrieveOrderAnalytics,
} from '../lib/data/order-analytics';

export const useOrderAnalytics = (
  preset: string,
  query: AnalyticsDateRange | undefined,
  comparison: DateComparison = 'previous_period',
  options?: Omit<
    UseQueryOptions<OrderAnalyticsResponse | undefined, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery({
    queryKey: ['order-analytics', preset, JSON.stringify(query), comparison],
    queryFn: async () => {
      const data = await retrieveOrderAnalytics(preset, query, comparison);
      return data;
    },
    ...options,
  });
};
