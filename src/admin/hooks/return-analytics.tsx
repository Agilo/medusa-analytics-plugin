import { useQuery } from '@tanstack/react-query';
import type { UseQueryOptions } from '@tanstack/react-query';
import type { AnalyticsDateRange } from '../lib/data/date-range';
import {
  ReturnAnalyticsResponse,
  retrieveReturnAnalytics,
} from '../lib/data/return-analytics';

export const useReturnAnalytics = (
  preset: string,
  query: AnalyticsDateRange | undefined,
  options?: Omit<
    UseQueryOptions<ReturnAnalyticsResponse | undefined, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery({
    queryKey: ['return-analytics', preset, JSON.stringify(query)],
    queryFn: async () => {
      const data = await retrieveReturnAnalytics(preset, query);
      return data;
    },
    ...options,
  });
};
