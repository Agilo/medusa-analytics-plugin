export const chartSeriesColors = {
  primary: '#4f8a66',
  secondary: '#7089a2',
  tertiary: '#a47b52',
  danger: '#ba7f7f',
  neutral: '#858c92',
};

export const chartSeriesPalette = [
  chartSeriesColors.primary,
  chartSeriesColors.secondary,
  chartSeriesColors.tertiary,
  chartSeriesColors.danger,
  chartSeriesColors.neutral,
];

export const productVariantPalette = [
  '#5f8569',
  '#4f765b',
  '#758f77',
  '#547e8a',
  '#426c79',
  '#738d9b',
  '#a4784d',
  '#90673f',
  '#b1885e',
  '#a46d80',
  '#85566a',
  '#986b7c',
];

export const getChartTheme = () => ({
  grid: 'var(--border-base)',
  axis: 'var(--border-strong)',
  tick: 'var(--fg-subtle)',
  tooltipBackground: 'var(--bg-base)',
  tooltipBorder: 'var(--border-base)',
  tooltipText: 'var(--fg-base)',
  cursor: 'var(--alpha-250)',
  currentPeriod: 'var(--tag-green-icon)',
  previousPeriod: 'var(--fg-subtle)',
});

export const chartTooltipStyle = () => {
  const theme = getChartTheme();
  return {
    contentStyle: {
      backgroundColor: theme.tooltipBackground,
      border: `1px solid ${theme.tooltipBorder}`,
      borderRadius: '6px',
      color: theme.tooltipText,
      boxShadow: 'var(--elevation-flyout)',
      fontSize: '12px',
      padding: '8px 10px',
    },
    labelStyle: {
      color: theme.tooltipText,
      fontWeight: 600,
      marginBottom: '4px',
    },
    itemStyle: { color: theme.tooltipText, padding: '1px 0' },
  };
};
