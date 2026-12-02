import { Button } from '@medusajs/ui';
import { ArrowUpRightOnBox } from '@medusajs/icons';
import { ChartCard } from './ChartCard';
import { BarChart } from '../components/BarChart';
import { LineChart } from './LineChart';
import { useProductAnalytics } from '../hooks/product-analytics';
import { useIntervalRange } from '../hooks/use-interval-range';
import { useCustomerAnalytics } from '../hooks/customer-analytics';
import { ChartStateWrapper, KPI_CONTENT_HEIGHT } from './StateWrappers';
import { withOptionalAnalyticsRange } from '../lib/analytics-widgets-links';
import { useOrderAnalytics } from '../hooks/order-analytics';
import { chartSeriesColors } from './chart-theme';

const AnalyticsAction: React.FC<{ href: string; label: string }> = ({
  href,
  label,
}) => (
  <Button
    asChild
    size="small"
    variant="transparent"
    className="text-ui-fg-muted"
  >
    <a href={href} aria-label={label} title={label}>
      <ArrowUpRightOnBox className="size-4" aria-hidden="true" />
    </a>
  </Button>
);

// Products
export const TopSellingProducts = () => {
  const { range } = useIntervalRange();
  const { data, isLoading, isError, error } = useProductAnalytics(range);
  const topThreeSellers = data?.productQuantitySold
    ?.filter((item) => item.quantity > 0)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 3);

  return (
    <ChartCard
      title="Top-Selling Products"
      compact
      className="flex h-full flex-col"
      contentClassName="flex flex-1 flex-col"
      action={
        <AnalyticsAction
          href={withOptionalAnalyticsRange(
            '/app/analytics?tab=products',
            range,
          )}
          label="Open product analytics"
        />
      }
    >
      <ChartStateWrapper
        loadingVariant="bar-horizontal"
        stretch
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        isEmpty={!topThreeSellers || topThreeSellers.length === 0}
        compact
      >
        <div
          className="w-full min-w-0 text-xs"
          style={{ height: 120, minHeight: 120, flexGrow: 1 }}
        >
          <BarChart
            compact
            isHorizontal
            data={topThreeSellers}
            yAxisDataKey="quantity"
            xAxisDataKey="productTitle"
            colorKeyField="productTitle"
            hideTooltip
          />
        </div>
      </ChartStateWrapper>
    </ChartCard>
  );
};

export const LowStockVariants = () => {
  const { range } = useIntervalRange();
  const { data, isLoading, isError, error } = useProductAnalytics(range);

  return (
    <ChartCard
      title="Low Stock Variants"
      compact
      className="flex h-full flex-col"
      contentClassName="flex flex-1 flex-col"
      action={
        <AnalyticsAction
          href={withOptionalAnalyticsRange(
            '/app/analytics?tab=products#:~:text=Low%20Stock%20Variants',
            range,
          )}
          label="Open low stock variants analytics"
        />
      }
    >
      <ChartStateWrapper
        loadingVariant="bar-horizontal"
        stretch
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        isEmpty={!data?.lowStockVariants || data.lowStockVariants.length === 0}
        compact
      >
        <div
          className="w-full min-w-0 text-xs"
          style={{ height: 120, minHeight: 120, flexGrow: 1 }}
        >
          <BarChart
            compact
            isHorizontal
            data={data?.lowStockVariants}
            xAxisDataKey="variantName"
            yAxisDataKey="inventoryQuantity"
            colorKeyField="variantName"
            hideTooltip
          />
        </div>
      </ChartStateWrapper>
    </ChartCard>
  );
};

export const BottomSellingProducts = () => {
  const { range } = useIntervalRange();
  const { data, isLoading, isError, error } = useProductAnalytics(range);
  const topThreeWorstSellingProducts = data?.bottomSellingProducts;

  return (
    <ChartCard
      title="Least-Selling Products"
      compact
      className="flex h-full flex-col"
      contentClassName="flex flex-1 flex-col"
      action={
        <AnalyticsAction
          href={withOptionalAnalyticsRange(
            '/app/analytics?tab=products',
            range,
          )}
          label="Open product analytics"
        />
      }
    >
      <ChartStateWrapper
        loadingVariant="bar-horizontal"
        stretch
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        isEmpty={
          !topThreeWorstSellingProducts ||
          topThreeWorstSellingProducts.length === 0
        }
        compact
      >
        <div
          className="w-full min-w-0 text-xs"
          style={{ height: 120, minHeight: 120, flexGrow: 1 }}
        >
          <BarChart
            compact
            isHorizontal
            data={topThreeWorstSellingProducts}
            yAxisDataKey="quantity"
            xAxisDataKey="productTitle"
            colorKeyField="productTitle"
            hideTooltip
          />
        </div>
      </ChartStateWrapper>
    </ChartCard>
  );
};

// Customers
export const NewVsReturningCustomers = () => {
  const { range } = useIntervalRange();
  const { data, isLoading, isError, error } = useCustomerAnalytics(range);

  return (
    <ChartCard
      title="New vs Returning Customers"
      compact
      className="h-full"
      action={
        <AnalyticsAction
          href={withOptionalAnalyticsRange(
            '/app/analytics?tab=customers',
            range,
          )}
          label="Open customer analytics"
        />
      }
    >
      <ChartStateWrapper
        height={KPI_CONTENT_HEIGHT}
        loadingVariant="line-multi"
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        isEmpty={!data?.customer_count || data.customer_count.length === 0}
        compact
      >
        <div
          className="h-full w-full min-w-0"
          style={{ height: KPI_CONTENT_HEIGHT }}
        >
          <LineChart
            compact
            data={data?.customer_count}
            xAxisDataKey="name"
            series={[
              {
                dataKey: 'new_customers',
                name: 'New customers',
                color: chartSeriesColors.primary,
              },
              {
                dataKey: 'returning_customers',
                name: 'Returning customers',
                color: chartSeriesColors.secondary,
              },
            ]}
            hideTooltip
          />
        </div>
      </ChartStateWrapper>
    </ChartCard>
  );
};

export const TopCustomerGroupBySales = () => {
  const { range } = useIntervalRange();
  const { data, isLoading, isError, error } = useCustomerAnalytics(range);
  const topCustomerGroups = (data?.customer_group ?? [])
    .slice()
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);

  return (
    <ChartCard
      title="Top Customer Groups by Order Value"
      compact
      className="h-full"
      action={
        <AnalyticsAction
          href={withOptionalAnalyticsRange(
            '/app/analytics?tab=customers#:~:text=Top%20Customer%20Groups%20by%20Order%20Value',
            range,
          )}
          label="Open customer group analytics"
        />
      }
    >
      <ChartStateWrapper
        height={KPI_CONTENT_HEIGHT}
        loadingVariant="bar-horizontal"
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        isEmpty={topCustomerGroups.length === 0}
        compact
      >
        <div
          className="h-full w-full min-w-0"
          style={{ height: KPI_CONTENT_HEIGHT }}
        >
          <BarChart
            compact
            data={topCustomerGroups}
            xAxisDataKey="name"
            yAxisDataKey="total"
            isHorizontal
            yAxisTickFormatter={(value) =>
              new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: data?.currency_code || 'EUR',
                maximumFractionDigits: 0,
              }).format(
                typeof value === 'number'
                  ? value
                  : typeof value === 'string'
                    ? Number(value)
                    : 0,
              )
            }
            hideTooltip
          />
        </div>
      </ChartStateWrapper>
    </ChartCard>
  );
};

export const AverageSalesPerCustomer = () => {
  const { interval, range } = useIntervalRange();
  const ordersQuery = useOrderAnalytics(interval, range);
  const customersQuery = useCustomerAnalytics(range);

  const customersPerBucket = new Map(
    (customersQuery.data?.customer_count ?? []).map((point) => [
      point.name,
      (point.new_customers ?? 0) + (point.returning_customers ?? 0),
    ]),
  );

  const averageSalesPerCustomerTimeline = (
    ordersQuery.data?.order_sales ?? []
  ).map((point) => {
    const customersInBucket =
      customersPerBucket.get(point.name) ??
      customersQuery.data?.total_customers ??
      0;

    return {
      name: point.name,
      value:
        customersInBucket > 0
          ? Number((point.sales / customersInBucket).toFixed(2))
          : 0,
    };
  });

  return (
    <ChartCard
      title="Average Order Value per Customer"
      compact
      className="h-full"
      action={
        <AnalyticsAction
          href={withOptionalAnalyticsRange(
            '/app/analytics#:~:text=Order%20Value%20Over%20Time',
            range,
          )}
          label="Open order value analytics"
        />
      }
    >
      <ChartStateWrapper
        height={KPI_CONTENT_HEIGHT}
        isLoading={ordersQuery.isLoading || customersQuery.isLoading}
        isError={ordersQuery.isError || customersQuery.isError}
        errorMessage={
          ordersQuery.error?.message || customersQuery.error?.message
        }
        isEmpty={averageSalesPerCustomerTimeline.length === 0}
        compact
      >
        <div
          className="h-full w-full min-w-0"
          style={{ height: KPI_CONTENT_HEIGHT }}
        >
          <LineChart
            compact
            data={averageSalesPerCustomerTimeline}
            xAxisDataKey="name"
            yAxisDataKey="value"
            yAxisTickFormatter={(value) =>
              new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: ordersQuery.data?.currency_code || 'EUR',
                maximumFractionDigits: 0,
              }).format(
                typeof value === 'number'
                  ? value
                  : typeof value === 'string'
                    ? Number(value)
                    : 0,
              )
            }
            hideTooltip
          />
        </div>
      </ChartStateWrapper>
    </ChartCard>
  );
};
