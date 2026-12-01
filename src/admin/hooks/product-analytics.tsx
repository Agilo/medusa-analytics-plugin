import { useQuery } from '@tanstack/react-query';
import type { UseQueryOptions } from '@tanstack/react-query';
import type { AnalyticsDateRange } from '../lib/data/date-range';
import { retrieveProductAnalytics } from '../lib/data/product-analytics';
import type { ProductAnalyticsResponse } from '../../api/admin/agilo-analytics/products/route';

export const useProductAnalytics = (
  query: AnalyticsDateRange | undefined,
  options?: Omit<
    UseQueryOptions<ProductAnalyticsResponse | undefined, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery({
    queryKey: ['product-analytics', query?.from, query?.to],
    queryFn: async () => {
      const data = await retrieveProductAnalytics(query);
      return data;
    },
    ...options,
  });
};
