import * as React from 'react';
import { ChartBar, ExclamationCircle } from '@medusajs/icons';
import { Button, Text } from '@medusajs/ui';
import { ChartCard } from './ChartCard';

type ChartLoadingVariant =
  | 'line'
  | 'line-comparison'
  | 'line-multi'
  | 'bar'
  | 'bar-horizontal'
  | 'bar-horizontal-stacked'
  | 'bar-stacked'
  | 'donut';

type BaseStateWrapperProps = {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  isEmpty?: boolean;
  compact?: boolean;
  height?: number;
  emptyText?: string;
  loadingVariant?: ChartLoadingVariant;
  loadingFooter?: React.ReactNode;
  loadingAxisWidth?: number;
  loadingMetricWidth?: number;
  stretch?: boolean;
  children: React.ReactNode;
};

const PlaceholderLabel: React.FC<{ width: number }> = ({ width }) => (
  <span
    className="block"
    style={{
      width,
      maxWidth: '100%',
      height: 5,
      opacity: 0.3,
      backgroundColor: 'var(--fg-disabled)',
      borderRadius: 2,
    }}
  />
);

const PlaceholderLegend = () => (
  <div
    className="flex items-center justify-center gap-3"
    style={{ height: 24 }}
  >
    {[0, 1].map((index) => (
      <span key={index} className="flex items-center gap-1">
        <span
          className="rounded-full"
          style={{
            width: 8,
            height: 8,
            opacity: 0.3,
            backgroundColor: 'var(--fg-disabled)',
          }}
        />
        <PlaceholderLabel width={50} />
      </span>
    ))}
  </div>
);

const ProductChartLoadingState: React.FC<{ height: number }> = ({ height }) => (
  <div role="status" aria-label="Loading chart" style={{ height }}>
    <div
      aria-hidden="true"
      className="flex h-full flex-col"
      style={{ paddingTop: 8, paddingRight: 12, paddingBottom: 4 }}
    >
      <div className="flex min-h-0 flex-1 flex-col justify-around">
        {[86, 74, 62, 50].map((width, index) => (
          <div key={index} className="flex items-center" style={{ gap: 8 }}>
            <div className="flex shrink-0 justify-end" style={{ width: 128 }}>
              <PlaceholderLabel width={80} />
            </div>
            <div className="flex min-w-0 flex-1">
              <div
                className="flex overflow-hidden"
                style={{
                  width: `${width}%`,
                  height: 30,
                  gap: 2,
                  borderRadius: 2,
                }}
              >
                {[40, 35, 25].map((segment, segmentIndex) => (
                  <div
                    key={segmentIndex}
                    style={{
                      width: `${segment}%`,
                      backgroundColor: 'var(--fg-disabled)',
                      opacity: 0.3,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          height: 30,
          marginLeft: 136,
          borderTop: '1px solid var(--border-base)',
        }}
      />
      <div
        className="flex items-center justify-center gap-3"
        style={{ height: 40 }}
      >
        {[0, 1, 2].map((index) => (
          <PlaceholderLabel key={index} width={52} />
        ))}
      </div>
    </div>
  </div>
);

const ChartLoadingState: React.FC<{
  height: number;
  variant?: ChartLoadingVariant;
  compact?: boolean;
  axisWidth?: number;
  stretch?: boolean;
}> = ({
  height,
  variant = 'line',
  compact = false,
  axisWidth: overrideAxisWidth,
  stretch = false,
}) => {
  if (variant === 'bar-horizontal-stacked') {
    return <ProductChartLoadingState height={height} />;
  }

  const horizontal = variant === 'bar-horizontal';
  const hasLegend =
    variant === 'donut' ||
    variant === 'bar-stacked' ||
    variant === 'line-multi';
  const comparison = variant === 'line-comparison';
  const axisWidth =
    overrideAxisWidth ??
    (horizontal ? (compact ? 88 : 160) : compact ? 32 : 44);
  const horizontalBars = compact ? [74, 55, 36] : [86, 72, 55, 38];
  const verticalBars =
    variant === 'bar-stacked'
      ? [38, 50, 32, 58, 43, 68, 48, 54, 36, 62, 47, 72]
      : [70, 52, 37];

  return (
    <div
      role="status"
      aria-label="Loading chart"
      style={{ height, minHeight: height, flexGrow: stretch ? 1 : undefined }}
    >
      <div
        aria-hidden="true"
        className="flex h-full w-full flex-col"
        style={{ paddingTop: 8, paddingRight: 8 }}
      >
        {comparison && (
          <div
            className="flex items-center justify-end gap-2"
            style={{ height: 18 }}
          >
            <PlaceholderLabel width={46} />
            <PlaceholderLabel width={52} />
          </div>
        )}
        {variant === 'donut' ? (
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <svg
              viewBox="0 0 160 160"
              className="h-full text-ui-fg-disabled"
              style={{ maxWidth: '100%' }}
            >
              <circle
                cx="80"
                cy="80"
                r="50"
                fill="none"
                stroke="currentColor"
                strokeWidth="16"
                strokeDasharray="98 3 210 3"
                transform="rotate(-90 80 80)"
                opacity="0.3"
              />
            </svg>
          </div>
        ) : (
          <>
            <div className="flex min-h-0 flex-1">
              <div
                className="flex shrink-0 flex-col items-end justify-between"
                style={{
                  width: axisWidth,
                  paddingRight: 8,
                  paddingTop: 4,
                  paddingBottom: 3,
                }}
              >
                {(horizontal ? horizontalBars : [0, 1, 2, 3, 4]).map(
                  (_, index) => (
                    <PlaceholderLabel
                      key={index}
                      width={horizontal ? (compact ? 46 : 80) : 22}
                    />
                  ),
                )}
              </div>
              <div
                className="relative min-w-0 flex-1 overflow-hidden"
                style={{ borderBottom: '1px solid var(--border-base)' }}
              >
                <div
                  className={
                    horizontal
                      ? 'absolute inset-0 flex justify-between'
                      : 'absolute inset-0 flex flex-col justify-between'
                  }
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <div
                      key={index}
                      style={
                        horizontal
                          ? {
                              height: '100%',
                              borderLeft: '1px dashed var(--border-base)',
                            }
                          : {
                              width: '100%',
                              borderTop: '1px dashed var(--border-base)',
                            }
                      }
                    />
                  ))}
                </div>
                {variant.startsWith('line') ? (
                  <svg
                    viewBox="0 0 600 180"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full text-ui-fg-disabled"
                  >
                    <path
                      d="M0 126 C48 124 55 83 102 94 S158 145 205 119 S266 60 314 84 S370 143 416 102 S473 50 514 72 S560 114 600 38"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      opacity="0.3"
                    />
                    <path
                      d="M0 145 C52 134 70 114 110 121 S164 91 207 105 S269 136 315 118 S373 80 416 93 S470 120 516 96 S568 68 600 75"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray="7 8"
                      strokeLinecap="round"
                      opacity="0.3"
                    />
                  </svg>
                ) : horizontal ? (
                  <div
                    className="absolute inset-0 flex flex-col justify-between"
                    style={{ padding: compact ? '4px 0' : '8px 0' }}
                  >
                    {horizontalBars.map((width, index) => (
                      <div
                        key={index}
                        style={{
                          width: `${width}%`,
                          backgroundColor: 'var(--fg-disabled)',
                          borderRadius: '0 3px 3px 0',
                          height: compact ? 12 : 20,
                          maxHeight: '17%',
                          opacity: 0.3,
                          position: 'relative',
                        }}
                      ></div>
                    ))}
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-end justify-around gap-1">
                    {verticalBars.map((barHeight, index) => (
                      <div
                        key={index}
                        className="overflow-hidden"
                        style={{
                          backgroundColor: 'var(--fg-disabled)',
                          borderRadius: '3px 3px 0 0',
                          width: variant === 'bar' ? '14%' : '6%',
                          maxWidth: 34,
                          height: `${barHeight}%`,
                          opacity: 0.3,
                        }}
                      >
                        {variant === 'bar-stacked' && (
                          <div
                            style={{
                              height: '33%',
                              borderBottom: '2px solid var(--bg-base)',
                            }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div
              className="flex justify-between"
              style={{
                marginLeft: axisWidth,
                height: compact ? 20 : 30,
                paddingTop: 8,
              }}
            >
              {Array.from({ length: compact ? 3 : 5 }, (_, index) => (
                <PlaceholderLabel key={index} width={compact ? 16 : 24} />
              ))}
            </div>
          </>
        )}
        {hasLegend && <PlaceholderLegend />}
      </div>
      <div className="sr-only">Loading analytics data</div>
    </div>
  );
};

const ChartMessage: React.FC<{
  kind: 'error' | 'empty';
  message: string;
  detail?: string;
  height: number;
}> = ({ kind, message, detail, height }) => {
  const isError = kind === 'error';
  const Icon = isError ? ExclamationCircle : ChartBar;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className="flex w-full flex-col items-center justify-center gap-2 px-4 text-center"
      style={{ minHeight: height }}
    >
      <div
        className={`flex size-8 items-center justify-center rounded-full border border-ui-border-base bg-ui-bg-subtle ${
          isError ? 'text-ui-fg-error' : 'text-ui-fg-muted'
        }`}
      >
        <Icon className="size-4" />
      </div>
      <div className="flex flex-col gap-1">
        <Text size="small" leading="compact" weight="plus">
          {message}
        </Text>
        <Text
          size="xsmall"
          leading="compact"
          className="max-w-72 text-ui-fg-muted"
        >
          {detail ||
            (isError ? 'Try again in a moment.' : 'Try another date range.')}
        </Text>
      </div>
    </div>
  );
};

export const MetricErrorState: React.FC = () => (
  <div
    role="alert"
    className="flex min-h-[48px] items-center gap-2 text-ui-fg-error"
  >
    <div className="flex size-7 shrink-0 items-center justify-center rounded-full border border-ui-border-base bg-ui-bg-subtle">
      <ExclamationCircle className="size-3.5" />
    </div>
    <Text size="xsmall" leading="compact">
      Metric data couldn’t be loaded. Try again in a moment.
    </Text>
  </div>
);

export const ChartStateWrapper: React.FC<BaseStateWrapperProps> = ({
  isLoading,
  isError,
  errorMessage,
  isEmpty = false,
  compact = false,
  height,
  emptyText = 'No chart data for this period.',
  loadingVariant = 'line',
  loadingFooter,
  loadingAxisWidth,
  stretch = false,
  children,
}) => {
  const stateHeight = height ?? (compact ? 120 : 240);

  if (isLoading) {
    return (
      <>
        <ChartLoadingState
          height={stateHeight}
          variant={loadingVariant}
          compact={compact}
          axisWidth={loadingAxisWidth}
          stretch={stretch}
        />
        {loadingFooter}
      </>
    );
  }

  if (isError) {
    return (
      <ChartMessage
        kind="error"
        message="Chart data couldn’t be loaded"
        detail={errorMessage || undefined}
        height={stateHeight}
      />
    );
  }

  if (isEmpty) {
    return (
      <ChartMessage kind="empty" message={emptyText} height={stateHeight} />
    );
  }

  return children;
};

export const KPI_CONTENT_HEIGHT = 152;
export const KPI_METRIC_HEIGHT = 28;
export const KPI_CHART_HEIGHT = 116;

export const KPIStateWrapper: React.FC<BaseStateWrapperProps> = ({
  isLoading,
  isError,
  errorMessage,
  isEmpty = false,
  emptyText = 'No KPI data for this period.',
  loadingAxisWidth,
  loadingMetricWidth = 72,
  children,
}) => {
  return (
    <div style={{ height: KPI_CONTENT_HEIGHT }}>
      {isLoading ? (
        <div className="flex h-full flex-col" style={{ gap: 8 }}>
          <div
            role="status"
            aria-label="Loading metric"
            className="flex flex-wrap items-baseline gap-x-3"
            style={{ minHeight: KPI_METRIC_HEIGHT, flexShrink: 0 }}
          >
            <span
              style={{
                width: loadingMetricWidth,
                height: 20,
                borderRadius: 4,
                backgroundColor: 'var(--fg-disabled)',
                opacity: 0.3,
              }}
            />
            <span
              style={{
                width: 140,
                height: 10,
                borderRadius: 4,
                backgroundColor: 'var(--fg-disabled)',
                opacity: 0.3,
              }}
            />
          </div>
          <div
            role="status"
            aria-label="Loading chart"
            style={{ height: KPI_CHART_HEIGHT, flexShrink: 0 }}
          >
            <div
              aria-hidden="true"
              className="flex h-full flex-col"
              style={{ paddingRight: 4 }}
            >
              <div
                className="flex items-center justify-end gap-2"
                style={{ height: 14, flexShrink: 0 }}
              >
                <PlaceholderLabel width={46} />
                <PlaceholderLabel width={32} />
              </div>
              <div
                className="flex-1"
                style={{ marginLeft: loadingAxisWidth ?? 34, minHeight: 0 }}
              >
                <svg
                  viewBox="0 0 600 60"
                  preserveAspectRatio="none"
                  className="h-full w-full text-ui-fg-disabled"
                >
                  <path
                    d="M0 40 C100 37 150 29 230 34 S350 42 430 25 S535 27 600 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.3"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      ) : isError || isEmpty ? (
        <ChartMessage
          kind={isError ? 'error' : 'empty'}
          message={isError ? 'Metric data couldn’t be loaded' : emptyText}
          detail={isError ? errorMessage : undefined}
          height={KPI_CONTENT_HEIGHT}
        />
      ) : (
        children
      )}
    </div>
  );
};

export const TableErrorState: React.FC<{
  title: string;
  onRetry: () => void;
}> = ({ title, onRetry }) => (
  <ChartCard title={title}>
    <div
      role="alert"
      className="flex min-h-32 flex-col items-center justify-center gap-2 text-center"
    >
      <Text size="small" weight="plus">
        Table data couldn’t be loaded
      </Text>
      <Button size="small" variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  </ChartCard>
);
