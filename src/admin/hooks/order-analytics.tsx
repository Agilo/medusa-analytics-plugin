import { useQuery } from '@tanstack/react-query';
import type { UseQueryOptions } from '@tanstack/react-query';
import type { AnalyticsDateRange } from '../lib/data/date-range';
import {
  OrderAnalyticsResponse,
  retrieveOrderAnalytics,
} from '../lib/data/order-analytics';

export const useOrderAnalytics = (
  preset: string,
  query: AnalyticsDateRange | undefined,
  options?: Omit<
    UseQueryOptions<OrderAnalyticsResponse | undefined, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery({
    queryKey: ['order-analytics', preset, JSON.stringify(query)],
    queryFn: async () => {
      const data = await retrieveOrderAnalytics(preset, query);
      return data;
    },
    ...options,
  });
};
