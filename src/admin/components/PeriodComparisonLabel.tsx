import React from 'react';
import { clx, Text } from '@medusajs/ui';
import { ArrowDownMini, ArrowUpMini, MinusMini } from '@medusajs/icons';

type PeriodComparisonLabelProps = {
  percentage: number | null;
  size?: 'small' | 'xsmall';
};

export const PeriodComparisonLabel: React.FC<PeriodComparisonLabelProps> = ({
  percentage,
  size = 'small',
}) => (
  <Text size={size} className="text-ui-fg-muted">
    {percentage === null ? (
      'No previous data'
    ) : (
      <>
        <span
          className={clx(
            percentage > 0 && 'text-ui-tag-green-text',
            percentage === 0 && 'text-ui-fg-muted',
            percentage < 0 && 'text-ui-fg-error',
            'inline-flex items-baseline gap-0.5',
          )}
        >
          {percentage > 0 && (
            <ArrowUpMini className="size-3 self-center" viewBox="0 0 15 15" />
          )}
          {percentage === 0 && (
            <MinusMini className="size-3 self-center" viewBox="0 0 15 15" />
          )}
          {percentage < 0 && (
            <ArrowDownMini className="size-3 self-center" viewBox="0 0 15 15" />
          )}
          {new Intl.NumberFormat(undefined, {
            style: 'percent',
            maximumFractionDigits: 2,
          }).format(Math.abs(percentage))}
        </span>{' '}
        <span className="sr-only">
          {percentage > 0
            ? ' increase'
            : percentage < 0
              ? ' decrease'
              : ' change'}
        </span>{' '}
        from the previous period
      </>
    )}
  </Text>
);
