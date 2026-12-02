import { MedusaRequest, MedusaResponse } from '@medusajs/framework/http';
import {
  BigNumber,
  ContainerRegistrationKeys,
  MedusaError,
} from '@medusajs/framework/utils';
import {
  adminOrdersListQuerySchema,
  calculateDateRangeMethod,
  formatZodIssues,
  getAllDateGroupingKeys,
  getDateGroupingKey,
  getPercentChange,
  ANALYTICS_EXCLUDED_ORDER_STATUSES,
  DEFAULT_DATE_COMPARISON,
} from '../../../../utils/orders';
import { formatDateOnly } from '../../../../utils/dates';
import {
  createStoreCurrencyConverter,
  getStoreCurrencyAndRates,
} from '../../../../utils/currency';

export { adminOrdersListQuerySchema };

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const result = adminOrdersListQuerySchema.safeParse(req.query);
  if (!result.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      formatZodIssues(result.error),
    );
  }
  const validatedQuery = result.data;

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER);

  const fetchOrders = async (dateRange: { from: string; to: string }) => {
    const { data: orders } = await query.graph({
      entity: 'order',
      fields: [
        'id',
        'total',
        'created_at',
        'status',
        'currency_code',
        'region.name',
      ],
      pagination: {
        order: {
          created_at: 'asc',
        },
      },
      filters: {
        created_at: {
          $gte: dateRange.from + 'T00:00:00Z',
          $lte: dateRange.to + 'T23:59:59.999Z',
        },
        status: { $nin: [...ANALYTICS_EXCLUDED_ORDER_STATUSES] },
      },
    });
    return orders;
  };

  const { currencyCode, exchangeRates } = await getStoreCurrencyAndRates(
    req.scope,
  );
  const toStoreCurrency = createStoreCurrencyConverter({
    currencyCode,
    exchangeRates,
    logger,
  });

  const calculateDateRange = calculateDateRangeMethod[validatedQuery.preset];

  if (!calculateDateRange) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      'Invalid preset value',
    );
  }

  const { current, previous, days } = calculateDateRange(validatedQuery);
  const comparison = validatedQuery.comparison ?? DEFAULT_DATE_COMPARISON;

  const currentFrom = formatDateOnly(current.start);
  const currentTo = formatDateOnly(current.end);
  const previousFrom = formatDateOnly(previous.start);
  const previousTo = formatDateOnly(previous.end);

  const orders = await fetchOrders({
    from: currentFrom,
    to: currentTo,
  });

  const prevRangeOrders = await fetchOrders({
    from: previousFrom,
    to: previousTo,
  });

  let groupBy: 'day' | 'week' | 'month' = 'day';
  if (days > 120) {
    groupBy = 'month';
  } else if (days > 30) {
    groupBy = 'week';
  }

  const keyRange = getAllDateGroupingKeys(groupBy, currentFrom, currentTo);

  let regions: Record<string, number> = {};
  let totalSales = 0;
  let statuses: Record<string, number> = {};

  const groupedByKey: Record<string, { orderCount: number; sales: number }> =
    {};
  const previousGroupedByKey: Record<
    string,
    { orderCount: number; sales: number }
  > = {};
  const alignmentDays = Math.round(
    (current.start.getTime() - previous.start.getTime()) / 86400000,
  );

  for (const order of orders) {
    const orderTotal = toStoreCurrency(
      new BigNumber(order.total).numeric,
      order.currency_code,
    );

    const key = getDateGroupingKey(
      new Date(order.created_at),
      groupBy,
      currentFrom,
      currentTo,
    );

    if (!groupedByKey[key]) {
      groupedByKey[key] = { orderCount: 0, sales: 0 };
    }

    groupedByKey[key].orderCount += 1;
    if (orderTotal !== null) {
      groupedByKey[key].sales += orderTotal;
      totalSales += orderTotal;

      if (order.region?.name) {
        regions[order.region.name] =
          (regions[order.region.name] ?? 0) + orderTotal;
      }
    }

    if (order.status) {
      statuses[order.status] = (statuses[order.status] ?? 0) + 1;
    }
  }

  let prevTotalSales = 0;
  for (const order of prevRangeOrders) {
    const orderTotal = toStoreCurrency(
      new BigNumber(order.total).numeric,
      order.currency_code,
    );
    if (orderTotal !== null) {
      prevTotalSales += orderTotal;
    }

    // Shift each previous date by the range length before grouping. This aligns
    // partial weeks and calendar months even when the periods cross months of
    // different lengths.
    const previousDate = new Date(order.created_at);
    const alignedDate = new Date(
      previousDate.getTime() + alignmentDays * 86400000,
    );
    const currentKey = getDateGroupingKey(
      alignedDate,
      groupBy,
      currentFrom,
      currentTo,
    );

    if (currentKey) {
      previousGroupedByKey[currentKey] ??= { orderCount: 0, sales: 0 };
      previousGroupedByKey[currentKey].orderCount += 1;
      if (orderTotal !== null) {
        previousGroupedByKey[currentKey].sales += orderTotal;
      }
    }
  }
  const prevTotalOrders = prevRangeOrders.length;

  const percentOrders = getPercentChange(orders.length, prevTotalOrders);
  const percentSales = getPercentChange(totalSales, prevTotalSales);

  const salesArray = keyRange.map((date) => ({
    name: date,
    sales: groupedByKey[date]?.sales ?? 0,
    previous_sales: previousGroupedByKey[date]?.sales ?? 0,
  }));

  const orderCountArray = keyRange.map((date) => ({
    name: date,
    count: groupedByKey[date]?.orderCount ?? 0,
    previous_count: previousGroupedByKey[date]?.orderCount ?? 0,
  }));

  const regionsArray = Object.entries(regions)
    .map(([region, amount]) => ({
      name: region,
      sales: Number(amount.toFixed(2)),
    }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  const statusesArray = Object.entries(statuses).map(([status, count]) => ({
    name: status,
    count,
  }));

  res.json({
    total_orders: orders.length,
    prev_orders_percent: percentOrders,
    regions: regionsArray,
    total_sales: totalSales,
    prev_sales_percent: percentSales,
    statuses: statusesArray,
    order_sales: salesArray,
    order_count: orderCountArray,
    previous_total_sales: prevTotalSales,
    previous_total_orders: prevTotalOrders,
    comparison_period: {
      current_from: currentFrom,
      current_to: currentTo,
      previous_from: previousFrom,
      previous_to: previousTo,
      comparison,
    },
    currency_code: currencyCode,
  } satisfies OrderAnalyticsResponse);
}

export type OrderAnalyticsResponse = {
  total_orders: number;
  regions: { name: string; sales: number }[];
  total_sales: number;
  statuses: { name: string; count: number }[];
  order_sales: {
    name: string;
    sales: number;
    previous_sales: number;
  }[];
  prev_sales_percent: number | null;
  previous_total_sales: number;
  previous_total_orders: number;
  comparison_period: {
    current_from: string;
    current_to: string;
    previous_from: string;
    previous_to: string;
    comparison: 'previous_period' | 'previous_year';
  };
  order_count: {
    name: string;
    count: number;
    previous_count: number;
  }[];
  prev_orders_percent: number | null;
  currency_code: string;
};
