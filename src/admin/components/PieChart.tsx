import React from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import {
  chartSeriesPalette,
  chartTooltipStyle,
  getChartTheme,
} from './chart-theme';

type PieChartProps = {
  data: any[] | undefined;
  dataKey: string;
  hideTooltip?: boolean;
};

export const PieChart: React.FC<PieChartProps> = ({
  data,
  dataKey,
  hideTooltip = false,
}) => {
  const tooltipStyle = chartTooltipStyle();
  const theme = getChartTheme();

  return (
    <ResponsiveContainer width="100%" height="100%" minHeight={160}>
      <RechartsPieChart>
        <Pie
          data={data}
          dataKey={dataKey}
          cx="50%"
          cy="50%"
          innerRadius="52%"
          outerRadius="72%"
          paddingAngle={2}
          stroke="var(--bg-base)"
          strokeWidth={2}
        >
          {data?.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={chartSeriesPalette[index % chartSeriesPalette.length]}
            />
          ))}
        </Pie>
        {!hideTooltip && <Tooltip {...tooltipStyle} />}
        <Legend
          verticalAlign="bottom"
          height={24}
          iconType="circle"
          formatter={(value) => String(value).replace(/_/g, ' ')}
          wrapperStyle={{ color: theme.tick, fontSize: 11, paddingTop: 4 }}
        />
      </RechartsPieChart>
    </ResponsiveContainer>
  );
};
