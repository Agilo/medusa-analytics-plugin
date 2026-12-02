import React from 'react';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useDarkMode } from '../hooks/use-dark-mode';
import { generateColorsForData } from '../lib/utils';
import { ValueType } from 'recharts/types/component/DefaultTooltipContent';
import {
  chartSeriesColors,
  chartTooltipStyle,
  getChartTheme,
} from './chart-theme';

type BarChartProps<T extends Record<string, unknown>> = {
  data: T[] | undefined;
  xAxisDataKey: keyof T;
  yAxisDataKey: keyof T;
  lineColor?: string;
  yAxisTickFormatter?: (value: ValueType | undefined) => string;
  isHorizontal?: boolean;
  useStableColors?: boolean;
  colorKeyField?: keyof T;
  hideTooltip?: boolean;
  compact?: boolean;
};

const axisStyle = (color: string, compact = false) => ({
  fill: color,
  fontSize: compact ? 9 : 11,
  fontFamily: 'inherit',
});

export const BarChart = <T extends Record<string, unknown>>({
  data,
  xAxisDataKey,
  yAxisDataKey,
  lineColor = chartSeriesColors.primary,
  yAxisTickFormatter,
  useStableColors = false,
  colorKeyField,
  isHorizontal = false,
  hideTooltip = false,
  compact = false,
}: BarChartProps<T>) => {
  const isDark = useDarkMode();
  const theme = getChartTheme();
  const tooltipStyle = chartTooltipStyle();
  const categoryTick = (value: string) =>
    value.length > 22 ? `${value.slice(0, 20)}…` : value;
  const colors = React.useMemo(() => {
    if (!useStableColors || !data || !colorKeyField) return [];
    return generateColorsForData(data, colorKeyField, 46, isDark ? 64 : 45);
  }, [data, useStableColors, colorKeyField, isDark]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart
        data={data}
        margin={{ top: compact ? 4 : 8, right: 8, bottom: 2, left: 0 }}
        layout={isHorizontal ? 'vertical' : 'horizontal'}
      >
        <CartesianGrid
          horizontal={!isHorizontal}
          vertical={isHorizontal}
          strokeDasharray="2 4"
          stroke={theme.grid}
        />
        <XAxis
          type={isHorizontal ? 'number' : 'category'}
          height={compact ? 20 : 30}
          dataKey={!isHorizontal ? String(xAxisDataKey) : undefined}
          tickFormatter={isHorizontal ? yAxisTickFormatter : undefined}
          tick={axisStyle(theme.tick, compact)}
          axisLine={compact ? false : { stroke: theme.axis }}
          tickLine={false}
          tickMargin={compact ? 3 : 8}
          minTickGap={compact ? 20 : 16}
        />
        <YAxis
          type={isHorizontal ? 'category' : 'number'}
          dataKey={isHorizontal ? String(xAxisDataKey) : undefined}
          tickFormatter={isHorizontal ? categoryTick : yAxisTickFormatter}
          allowDecimals={false}
          tick={axisStyle(theme.tick, compact)}
          tickCount={compact && !isHorizontal ? 3 : undefined}
          axisLine={false}
          tickLine={false}
          width={isHorizontal ? (compact ? 88 : 160) : compact ? 32 : 44}
        />
        {!hideTooltip && (
          <Tooltip
            cursor={{ fill: theme.cursor }}
            formatter={yAxisTickFormatter ? yAxisTickFormatter : undefined}
            {...tooltipStyle}
          />
        )}
        <Bar
          dataKey={String(yAxisDataKey)}
          fill={lineColor}
          radius={isHorizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]}
          maxBarSize={isHorizontal ? 20 : 34}
        >
          {useStableColors && colors.length > 0
            ? data?.map((_, index) => (
                <Cell key={`cell-${index}`} fill={colors[index]} />
              ))
            : null}
        </Bar>
      </RechartsBarChart>
    </ResponsiveContainer>
  );
};
