import * as React from 'react';
import { Button, Text } from '@medusajs/ui';
import { ArrowUpRightOnBox } from '@medusajs/icons';
import { PeriodComparisonLabel } from './PeriodComparisonLabel';
import { ChartCard } from './ChartCard';
import { LineChart } from './LineChart';
import { useIntervalRange } from '../hooks/use-interval-range';
import { useOrderAnalytics } from '../hooks/order-analytics';
import { withOptionalAnalyticsRange } from '../lib/analytics-widgets-links';
import {
  KPIStateWrapper,
  KPI_METRIC_HEIGHT,
  KPI_CHART_HEIGHT,
} from './StateWrappers';

const AnalyticsLinkButton: React.FC<{ href: string }> = ({ href }) => (
  <Button
    asChild
    size="small"
    variant="transparent"
    className="text-ui-fg-muted"
  >
    <a href={href} aria-label="View in Analytics" title="View in Analytics">
      <ArrowUpRightOnBox className="size-4" />
    </a>
  </Button>
);

// Orders
export const AverageOrderValue = () => {
  const { interval, range } = useIntervalRange();
  const { data, isLoading, isError, error } = useOrderAnalytics(
    interval,
    range,
  );

  const currentAov = data?.total_orders
    ? data.total_sales / data.total_orders
    : 0;
  const previousAov = data?.previous_total_orders
    ? data.previous_total_sales / data.previous_total_orders
    : 0;
  const aovChangeFormula = previousAov
    ? (currentAov - previousAov) / previousAov
    : null;

  const orderSales = data?.order_sales ?? [];
  const orderCount = data?.order_count ?? [];

  const aovTimeline = orderSales.map((point, index) => {
    const count = orderCount[index]?.count ?? 0;
    const previousCount = orderCount[index]?.previous_count ?? 0;
    const sales = point.sales;
    const previousSales = point.previous_sales;

    return {
      name: point.name,
      value: count > 0 ? sales / count : 0,
      previous_value: previousCount > 0 ? previousSales / previousCount : 0,
    };
  });

  return (
    <ChartCard
      title="Average order value"
      compact
      className="h-full"
      action={
        <AnalyticsLinkButton
          href={withOptionalAnalyticsRange(
            '/app/analytics?tab=orders#:~:text=Orders%20Over%20Time',
            range,
          )}
        />
      }
    >
      <KPIStateWrapper
        loadingMetricWidth={58}
        loadingAxisWidth={44}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
      >
        <div className="flex h-full flex-col" style={{ gap: 8 }}>
          <div
            className="flex flex-wrap items-baseline gap-x-3"
            style={{ minHeight: KPI_METRIC_HEIGHT, flexShrink: 0 }}
          >
            <Text size="xlarge" weight="plus">
              {new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: (data?.currency_code || 'EUR').toUpperCase(),
              }).format(
                data?.total_sales && data?.total_orders
                  ? data.total_sales / data.total_orders
                  : 0,
              )}
            </Text>
            <PeriodComparisonLabel percentage={aovChangeFormula} />
          </div>

          <div
            className="w-full"
            style={{ height: KPI_CHART_HEIGHT, flexShrink: 0 }}
          >
            <LineChart
              data={aovTimeline}
              xAxisDataKey="name"
              series={[
                { dataKey: 'value', period: 'current' },
                {
                  dataKey: 'previous_value',
                  period: 'previous',
                },
              ]}
              compact
              comparisonPeriod={data?.comparison_period}
              yAxisTickFormatter={(value) =>
                new Intl.NumberFormat(undefined, {
                  style: 'currency',
                  currency: (data?.currency_code || 'EUR').toUpperCase(),
                  notation: 'compact',
                  maximumFractionDigits: 1,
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
        </div>
      </KPIStateWrapper>
    </ChartCard>
  );
};

export const TotalSales = () => {
  const { interval, range } = useIntervalRange();
  const { data, isLoading, isError, error } = useOrderAnalytics(
    interval,
    range,
  );

  return (
    <ChartCard
      title="Order Value"
      compact
      className="h-full"
      action={
        <AnalyticsLinkButton
          href={withOptionalAnalyticsRange(
            '/app/analytics#:~:text=Order%20Value%20Over%20Time',
            range,
          )}
        />
      }
    >
      <KPIStateWrapper
        loadingMetricWidth={88}
        loadingAxisWidth={44}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
      >
        <div className="flex h-full flex-col" style={{ gap: 8 }}>
          <div
            className="flex flex-wrap items-baseline gap-x-3"
            style={{ minHeight: KPI_METRIC_HEIGHT, flexShrink: 0 }}
          >
            <Text size="xlarge" weight="plus">
              {new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: data?.currency_code || 'EUR',
              }).format(data?.total_sales || 0)}
            </Text>
            <PeriodComparisonLabel
              percentage={
                data?.prev_sales_percent == null
                  ? null
                  : data.prev_sales_percent / 100
              }
            />
          </div>

          <div
            className="w-full"
            style={{ height: KPI_CHART_HEIGHT, flexShrink: 0 }}
          >
            <LineChart
              data={data?.order_sales ?? []}
              xAxisDataKey="name"
              series={[
                { dataKey: 'sales', period: 'current' },
                {
                  dataKey: 'previous_sales',
                  period: 'previous',
                },
              ]}
              compact
              comparisonPeriod={data?.comparison_period}
              yAxisTickFormatter={(value) =>
                new Intl.NumberFormat(undefined, {
                  style: 'currency',
                  currency: data?.currency_code || 'EUR',
                  notation: 'compact',
                  maximumFractionDigits: 1,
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
        </div>
      </KPIStateWrapper>
    </ChartCard>
  );
};

export const TotalOrders = () => {
  const { interval, range } = useIntervalRange();
  const { data, isLoading, isError, error } = useOrderAnalytics(
    interval,
    range,
  );

  return (
    <ChartCard
      title="Total Orders"
      compact
      className="h-full"
      action={
        <AnalyticsLinkButton
          href={withOptionalAnalyticsRange(
            '/app/analytics#:~:text=Orders%20Over%20Time',
            range,
          )}
        />
      }
    >
      <KPIStateWrapper
        loadingMetricWidth={36}
        loadingAxisWidth={34}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
      >
        <div className="flex h-full flex-col" style={{ gap: 8 }}>
          <div
            className="flex flex-wrap items-baseline gap-x-3"
            style={{ minHeight: KPI_METRIC_HEIGHT, flexShrink: 0 }}
          >
            <Text size="xlarge" weight="plus">
              {data?.total_orders || 0}
            </Text>
            <PeriodComparisonLabel
              percentage={
                data?.prev_orders_percent == null
                  ? null
                  : data.prev_orders_percent / 100
              }
            />
          </div>

          <div
            className="w-full"
            style={{ height: KPI_CHART_HEIGHT, flexShrink: 0 }}
          >
            <LineChart
              data={data?.order_count ?? []}
              xAxisDataKey="name"
              series={[
                { dataKey: 'count', period: 'current' },
                {
                  dataKey: 'previous_count',
                  period: 'previous',
                },
              ]}
              compact
              comparisonPeriod={data?.comparison_period}
              hideTooltip
            />
          </div>
        </div>
      </KPIStateWrapper>
    </ChartCard>
  );
};
