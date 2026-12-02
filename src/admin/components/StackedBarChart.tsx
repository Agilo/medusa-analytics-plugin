import { format, isValid, parseISO } from 'date-fns';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ValueType } from 'recharts/types/component/DefaultTooltipContent';
import {
  chartSeriesPalette,
  chartTooltipStyle,
  getChartTheme,
} from './chart-theme';

type StackedBarChartProps<T extends Record<string, unknown>> = {
  data: T[] | undefined;
  xAxisDataKey: keyof T;
  yAxisTickFormatter?: (value: ValueType | undefined) => string;
  dataKeys: (keyof T)[];
  isHorizontal?: boolean;
  seriesNames?: Record<string, string>;
  seriesColors?: string[];
  hideTooltip?: boolean;
};

export const StackedBarChart = <T extends Record<string, unknown>>({
  data,
  xAxisDataKey,
  yAxisTickFormatter,
  dataKeys,
  isHorizontal = false,
  seriesNames,
  seriesColors = chartSeriesPalette,
  hideTooltip = false,
}: StackedBarChartProps<T>) => {
  const theme = getChartTheme();
  const tooltipStyle = chartTooltipStyle();
  const formatDateTick = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = parseISO(value);
    return isValid(date) ? format(date, 'MMM d') : value;
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: '1 1 0%', minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart
            data={data}
            layout={isHorizontal ? 'vertical' : 'horizontal'}
            margin={{
              top: 8,
              right: 12,
              bottom: isHorizontal ? 4 : 2,
              left: 0,
            }}
          >
            <CartesianGrid
              horizontal={!isHorizontal}
              vertical={isHorizontal}
              strokeDasharray="2 4"
              stroke={theme.grid}
            />
            <XAxis
              type={isHorizontal ? 'number' : 'category'}
              dataKey={!isHorizontal ? String(xAxisDataKey) : undefined}
              tick={{ fill: theme.tick, fontSize: 11, fontFamily: 'inherit' }}
              tickFormatter={
                isHorizontal
                  ? yAxisTickFormatter
                  : (value) => formatDateTick(String(value))
              }
              axisLine={{ stroke: theme.axis }}
              tickLine={false}
              tickMargin={isHorizontal ? 6 : 8}
              minTickGap={16}
            />
            <YAxis
              type={isHorizontal ? 'category' : 'number'}
              dataKey={isHorizontal ? String(xAxisDataKey) : undefined}
              tickFormatter={isHorizontal ? undefined : yAxisTickFormatter}
              allowDecimals={false}
              tick={{ fill: theme.tick, fontSize: 11, fontFamily: 'inherit' }}
              axisLine={false}
              tickLine={false}
              width={isHorizontal ? 136 : 44}
            />
            {!hideTooltip && (
              <Tooltip
                cursor={{ fill: theme.cursor }}
                formatter={(value, name) => [
                  yAxisTickFormatter ? yAxisTickFormatter(value) : value,
                  seriesNames?.[String(name)] ||
                    String(name).replace(/_/g, ' '),
                ]}
                {...tooltipStyle}
              />
            )}
            {!isHorizontal && (
              <Legend
                verticalAlign="bottom"
                height={24}
                iconType="circle"
                formatter={(value) =>
                  seriesNames?.[String(value)] ||
                  String(value).replace(/_/g, ' ')
                }
                wrapperStyle={{
                  color: theme.tick,
                  fontSize: 11,
                  paddingTop: 4,
                }}
              />
            )}
            {dataKeys.map((key, index) => (
              <Bar
                key={String(key)}
                dataKey={String(key)}
                stackId="analytics"
                fill={seriesColors[index % seriesColors.length]}
                radius={
                  index === dataKeys.length - 1
                    ? isHorizontal
                      ? [0, 3, 3, 0]
                      : [3, 3, 0, 0]
                    : 0
                }
                maxBarSize={isHorizontal ? 30 : 34}
              />
            ))}
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
      {isHorizontal && (
        <div
          aria-label="Chart series"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '4px 12px',
            maxHeight: 72,
            overflowY: 'auto',
            flexShrink: 0,
            paddingTop: 4,
            color: theme.tick,
            fontSize: 11,
          }}
        >
          {dataKeys.map((key, index) => (
            <span
              key={String(key)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: seriesColors[index % seriesColors.length],
                }}
              />
              {seriesNames?.[String(key)] || String(key).replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
