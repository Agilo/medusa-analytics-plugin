import React from 'react';
import { Container, Text } from '@medusajs/ui';

type ChartCardProps = {
  title: string;
  description?: string;
  compact?: boolean;
  flushContent?: boolean;
  action?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
};

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  description,
  compact = false,
  flushContent = false,
  action,
  className = '',
  contentClassName = '',
  children,
}) => (
  <Container className={`overflow-hidden p-0 ${className}`}>
    <div
      className={`flex flex-col gap-3 border-b border-ui-border-base sm:flex-row sm:items-center sm:justify-between ${
        compact ? 'min-h-10 px-3 py-1.5' : 'min-h-[52px] px-4 py-2.5'
      }`}
    >
      <div className="min-w-0">
        <Text size="small" leading="compact" weight="plus">
          {title}
        </Text>
        {description && (
          <Text
            size="xsmall"
            leading="compact"
            className="mt-1 text-ui-fg-muted"
          >
            {description}
          </Text>
        )}
      </div>
      {action && (
        <div className="flex w-full min-w-0 items-center justify-end gap-2 sm:w-auto">
          {action}
        </div>
      )}
    </div>
    <div
      className={`${compact ? 'px-3 py-1' : flushContent ? '' : 'px-4 py-3'} ${contentClassName}`}
    >
      {children}
    </div>
  </Container>
);
