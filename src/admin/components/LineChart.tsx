import React from 'react';
import { Text } from '@medusajs/ui';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
} from 'recharts';
import { ValueType } from 'recharts/types/component/DefaultTooltipContent';
import { format, parseISO, isValid } from 'date-fns';
import {
  chartSeriesColors,
  chartSeriesPalette,
  chartTooltipStyle,
  getChartTheme,
} from './chart-theme';

type LineChartSeries = {
  dataKey: string;
  color?: string;
  name?: string;
  period?: 'current' | 'previous';
};

type LineChartProps = {
  data: any[] | undefined;
  xAxisDataKey: string;
  yAxisDataKey?: string;
  lineColor?: string;
  series?: LineChartSeries[];
  yAxisTickFormatter?: (value: ValueType | undefined) => string;
  hideTooltip?: boolean;
  compact?: boolean;
  sparkline?: boolean;
  comparisonPeriod?: {
    current_from: string;
    current_to: string;
    previous_from: string;
    previous_to: string;
  };
};

const axisStyle = (color: string, compact = false) => ({
  fill: color,
  fontSize: compact ? 9 : 11,
  fontFamily: 'inherit',
});

export const LineChart: React.FC<LineChartProps> = ({
  data,
  xAxisDataKey,
  yAxisDataKey,
  lineColor = chartSeriesColors.primary,
  series,
  yAxisTickFormatter,
  hideTooltip = false,
  compact = false,
  sparkline = false,
  comparisonPeriod,
}) => {
  const theme = getChartTheme();
  const tooltipStyle = chartTooltipStyle();

  const resolvedSeries =
    series && series.length > 0
      ? series
      : yAxisDataKey
        ? [{ dataKey: yAxisDataKey, color: lineColor }]
        : [];
  const isPeriodComparison =
    resolvedSeries.length > 1 && resolvedSeries.every((item) => item.period);

  const getSeriesColor = (item: LineChartSeries, index: number) =>
    item.color ||
    (item.period === 'current'
      ? theme.currentPeriod
      : item.period === 'previous'
        ? theme.previousPeriod
        : chartSeriesPalette[index % chartSeriesPalette.length]) ||
    lineColor;

  const periodName = (item: LineChartSeries) => {
    if (!item.period) return item.name;
    const label = item.period === 'current' ? 'Current' : 'Previous';
    if (!comparisonPeriod) return label;
    const from =
      item.period === 'current'
        ? comparisonPeriod.current_from
        : comparisonPeriod.previous_from;
    const to =
      item.period === 'current'
        ? comparisonPeriod.current_to
        : comparisonPeriod.previous_to;
    return `${label} (${from} – ${to})`;
  };
  const compactComparison = compact && isPeriodComparison;
  const comparisonLegendHeight = compact ? 14 : 18;
  const compactSeriesLegend =
    compact && resolvedSeries.length > 1 && !isPeriodComparison ? (
      <div
        className="flex items-center justify-end gap-2"
        style={{ height: comparisonLegendHeight }}
        aria-label="Chart series"
      >
        {resolvedSeries.map((item, index) => (
          <span key={item.dataKey} className="inline-flex items-center gap-1">
            <svg width="14" height="6" aria-hidden="true">
              <path
                d="M0 3H14"
                stroke={getSeriesColor(item, index)}
                strokeWidth="2"
              />
            </svg>
            <Text size="xsmall" leading="compact" className="text-ui-fg-subtle">
              {item.name || item.dataKey.replace(/_/g, ' ')}
            </Text>
          </span>
        ))}
      </div>
    ) : null;
  const comparisonLegend = isPeriodComparison && (
    <div
      className="flex items-center gap-2"
      style={{ height: comparisonLegendHeight, justifyContent: 'flex-end' }}
      aria-label="Chart series"
    >
      {resolvedSeries.map((item, index) => (
        <span
          key={item.dataKey}
          className="inline-flex items-center gap-1"
          title={periodName(item)}
          aria-label={periodName(item)}
        >
          <svg width="14" height="6" aria-hidden="true">
            <path
              d="M0 3H14"
              stroke={getSeriesColor(item, index)}
              strokeWidth="2"
              strokeDasharray={item.period === 'previous' ? '4 3' : undefined}
            />
          </svg>
          <Text size="xsmall" leading="compact" className="text-ui-fg-subtle">
            {item.period === 'current'
              ? 'Current'
              : compact
                ? 'Prior'
                : 'Previous'}
          </Text>
        </span>
      ))}
    </div>
  );
  const chartLegend = comparisonLegend || compactSeriesLegend;
  const chartLegendHeight = chartLegend ? comparisonLegendHeight : 0;
  if (resolvedSeries.length === 0) return null;

  const chartMargin = sparkline
    ? { top: 4, right: 2, bottom: 2, left: 2 }
    : compact
      ? { top: 4, right: 4, bottom: 0, left: 0 }
      : { top: 8, right: 8, bottom: 2, left: 0 };
  const formatDateTick = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = parseISO(value);
    return isValid(date) ? format(date, 'MMM d') : value;
  };

  if (data?.length === 1) {
    return (
      <div className="relative h-full w-full">
        {chartLegend}
        <div
          style={{
            height: chartLegend
              ? `calc(100% - ${chartLegendHeight}px)`
              : '100%',
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={data} margin={chartMargin}>
              {!sparkline && (
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="2 4"
                  stroke={theme.grid}
                />
              )}
              <XAxis
                dataKey={xAxisDataKey}
                height={compact ? 18 : 30}
                tick={sparkline ? false : axisStyle(theme.tick, compact)}
                axisLine={sparkline ? false : { stroke: theme.axis }}
                tickLine={false}
                tickMargin={compact ? 2 : 8}
              />
              <YAxis
                tickFormatter={yAxisTickFormatter}
                allowDecimals={false}
                tick={sparkline ? false : axisStyle(theme.tick, compact)}
                hide={sparkline}
                axisLine={false}
                tickLine={false}
                width={
                  sparkline
                    ? 0
                    : yAxisTickFormatter
                      ? compactComparison
                        ? 44
                        : 56
                      : 34
                }
                tickCount={compact ? 3 : undefined}
              />
              {!hideTooltip && (
                <Tooltip
                  cursor={{ fill: theme.cursor }}
                  formatter={
                    yAxisTickFormatter ? yAxisTickFormatter : undefined
                  }
                  {...tooltipStyle}
                />
              )}
              {resolvedSeries.map((item, index) => (
                <Bar
                  key={`${item.dataKey}_${index}`}
                  dataKey={item.dataKey}
                  name={periodName(item)}
                  fill={getSeriesColor(item, index)}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={48}
                />
              ))}
              {resolvedSeries.length > 1 && !compact && !isPeriodComparison && (
                <Legend
                  verticalAlign="bottom"
                  height={24}
                  iconType="circle"
                  wrapperStyle={{
                    color: theme.tick,
                    fontSize: 11,
                    paddingTop: 4,
                  }}
                />
              )}
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {chartLegend}
      <div
        style={{
          height: chartLegend ? `calc(100% - ${chartLegendHeight}px)` : '100%',
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart data={data} margin={chartMargin}>
            {!sparkline && (
              <CartesianGrid
                vertical={false}
                strokeDasharray="2 4"
                stroke={theme.grid}
              />
            )}
            <XAxis
              dataKey={xAxisDataKey}
              height={compact ? 18 : 30}
              ticks={
                compact && data && data.length > 1
                  ? [data[0][xAxisDataKey], data[data.length - 1][xAxisDataKey]]
                  : undefined
              }
              tick={sparkline ? false : axisStyle(theme.tick, compact)}
              tickFormatter={(value) => formatDateTick(String(value))}
              axisLine={sparkline ? false : { stroke: theme.axis }}
              tickLine={false}
              tickMargin={compact ? 2 : 8}
              minTickGap={compactComparison ? 80 : compact ? 28 : 16}
            />
            <YAxis
              tickFormatter={yAxisTickFormatter}
              allowDecimals={false}
              tick={sparkline ? false : axisStyle(theme.tick, compact)}
              hide={sparkline}
              axisLine={false}
              tickLine={false}
              width={
                sparkline
                  ? 0
                  : yAxisTickFormatter
                    ? compactComparison
                      ? 44
                      : 56
                    : 34
              }
              tickCount={compact ? 3 : undefined}
            />
            {!hideTooltip && (
              <Tooltip
                cursor={{
                  stroke: theme.axis,
                  strokeWidth: 1,
                  fill: theme.cursor,
                }}
                formatter={yAxisTickFormatter ? yAxisTickFormatter : undefined}
                {...tooltipStyle}
              />
            )}
            {resolvedSeries.length > 1 && !isPeriodComparison && !compact && (
              <Legend
                verticalAlign="bottom"
                height={compact ? 16 : 24}
                iconType="circle"
                formatter={(value) =>
                  isPeriodComparison
                    ? String(value).startsWith('previous')
                      ? 'Prior'
                      : 'Current'
                    : String(value).replace(/_/g, ' ')
                }
                wrapperStyle={{
                  color: theme.tick,
                  fontSize: compact ? 9 : 11,
                  paddingTop: compact ? 1 : 4,
                }}
              />
            )}
            {resolvedSeries.map((item, index) => {
              const color = getSeriesColor(item, index);

              return (
                <Line
                  key={`${item.dataKey}_${index}`}
                  type="monotone"
                  dataKey={item.dataKey}
                  name={periodName(item)}
                  stroke={color}
                  strokeDasharray={
                    item.period === 'previous' ? '5 4' : undefined
                  }
                  strokeWidth={2}
                  dot={false}
                  activeDot={{
                    r: 4,
                    fill: color,
                    stroke: 'var(--bg-base)',
                    strokeWidth: 2,
                  }}
                  connectNulls
                />
              );
            })}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
