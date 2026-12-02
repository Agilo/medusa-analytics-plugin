import * as React from 'react';
import { defineRouteConfig } from '@medusajs/admin-sdk';
import { clx, Container, Heading, Select, Tabs, Text } from '@medusajs/ui';
import {
  ChartBar,
  ShoppingCart,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  User,
  ArrowUturnLeft,
  ReceiptPercent,
} from '@medusajs/icons';
import { ChartNoAxesCombined } from 'lucide-react';
import {
  endOfUtcMonth,
  addUtcDays,
  formatDateOnly,
  parseDateOnly,
  startOfUtcQuarter,
  startOfUtcMonth,
  startOfUtcYear,
  utcToday,
} from '../../../utils/dates';
import type { DateComparison } from '../../../utils/orders';
import {
  Button,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DateRangePicker,
  DateSegment,
  Dialog,
  Group,
  Heading as AriaHeading,
  Popover,
  RangeCalendar,
  DateValue,
} from 'react-aria-components';
import { CalendarDate } from '@internationalized/date';
import type { RangeValue } from '@react-types/shared';
import { useSearchParams } from 'react-router-dom';
import type { CalendarDateRange } from '../../lib/data/date-range';
import { LineChart } from '../../components/LineChart';
import { BarChart } from '../../components/BarChart';
import { PieChart } from '../../components/PieChart';
import { ChartCard } from '../../components/ChartCard';
import { PeriodComparisonLabel } from '../../components/PeriodComparisonLabel';
import {
  ChartStateWrapper,
  MetricErrorState,
  TableErrorState,
} from '../../components/StateWrappers';
import { ProductsTable } from '../../components/ProductsTable';
import { useProductAnalytics } from '../../hooks/product-analytics';
import { useOrderAnalytics } from '../../hooks/order-analytics';
import { SmallCardSkeleton } from '../../skeletons/SmallCardSkeleton';
import { ProductsTableSkeleton } from '../../skeletons/ProductsTableSkeleton';
import { useCustomerAnalytics } from '../../hooks/customer-analytics';
import { StackedBarChart } from '../../components/StackedBarChart';
import { productVariantPalette } from '../../components/chart-theme';
import { buildProductVariantChart } from '../../lib/product-variant-chart';
import { CustomersTableSkeleton } from '../../skeletons/CustomerTableSkeleton';
import { CustomersTable } from '../../components/CustomersTable';
import { useReturnAnalytics } from '../../hooks/return-analytics';
import type { ReturnAnalyticsResponse } from '../../lib/data/return-analytics';
import { ReturnedProductsTable } from '../../components/ReturnedProductsTable';
import { ReturnedProductsTableSkeleton } from '../../skeletons/ReturnedProductsTableSkeleton';

const NO_RETURNED_VARIANTS: ReturnAnalyticsResponse['returned_variants'] = [];

type ReturnedValueEntry = ReturnAnalyticsResponse['returned_value'][number];

const ReturnedValueMetrics: React.FC<{
  entries: ReturnedValueEntry[];
  comparison: DateComparison;
}> = ({ entries, comparison }) => {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [activeCurrencyCode, setActiveCurrencyCode] = React.useState(
    entries[0]?.currency_code,
  );
  const activeEntryIndex = entries.findIndex(
    (entry) => entry.currency_code === activeCurrencyCode,
  );
  const activeIndex = activeEntryIndex === -1 ? 0 : activeEntryIndex;

  const updateActiveIndex = () => {
    const track = trackRef.current;
    if (!track || !entries.length) return;

    const trackRect = track.getBoundingClientRect();
    const children = Array.from(track.children) as HTMLElement[];
    const maxScrollLeft = track.scrollWidth - track.clientWidth;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    if (track.scrollLeft >= maxScrollLeft - 1) {
      nearestIndex = children.length - 1;
    } else {
      children.forEach((child, index) => {
        const childRect = child.getBoundingClientRect();
        const distance = Math.abs(childRect.left - trackRect.left);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });
    }

    setActiveCurrencyCode(entries[nearestIndex]?.currency_code);
  };

  const goToEntry = (index: number) => {
    const track = trackRef.current;
    const child = track?.children[index] as HTMLElement | undefined;
    if (track && child) {
      const left =
        track.scrollLeft +
        child.getBoundingClientRect().left -
        track.getBoundingClientRect().left;
      track.scrollTo({ left, behavior: 'smooth' });
      setActiveCurrencyCode(entries[index]?.currency_code);
    }
  };

  return (
    <div className="group/returned-value relative min-w-0 flex-1">
      <Text size="small">Returned Value</Text>
      <div
        className={[
          'absolute right-0 top-0 hidden items-center gap-0 -translate-y-2',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:flex',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:flex',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:flex',
          '@max-[22rem]/returns-metric-card:static',
          '@max-[22rem]/returns-metric-card:mt-1',
          '@max-[22rem]/returns-metric-card:justify-end',
        ].join(' ')}
        role="group"
        aria-label="Returned value currencies"
      >
        {entries.map((entry, index) => (
          <button
            key={entry.currency_code}
            type="button"
            aria-label={`Show ${entry.currency_code} returned value`}
            aria-current={activeIndex === index ? 'true' : undefined}
            onClick={() => goToEntry(index)}
            className="group flex size-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full transition-colors ${
                activeIndex === index
                  ? 'bg-ui-fg-base'
                  : 'bg-ui-border-base group-hover:bg-ui-fg-muted'
              }`}
            />
          </button>
        ))}
      </div>
      <div
        ref={trackRef}
        onScroll={updateActiveIndex}
        className={[
          'grid min-w-0 grid-flow-col auto-cols-fr gap-5 overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:contain-paint',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:flex',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:flex-nowrap',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:overflow-x-auto',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:scroll-smooth',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:snap-x',
          'group-has-[.returned-value-metric:nth-child(5)]/returned-value:snap-mandatory',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:contain-paint',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:flex',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:flex-nowrap',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:overflow-x-auto',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:scroll-smooth',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:snap-x',
          '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:snap-mandatory',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:contain-paint',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:flex',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:flex-nowrap',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:overflow-x-auto',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:scroll-smooth',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:snap-x',
          '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:snap-mandatory',
        ].join(' ')}
      >
        {entries.map((entry) => {
          const formattedValue = new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: entry.currency_code,
          }).format(entry.value);
          const codeIsVisible = formattedValue
            .toUpperCase()
            .includes(entry.currency_code.toUpperCase());

          return (
            <div
              key={entry.currency_code}
              className={[
                'returned-value-metric flex min-w-0 snap-start flex-col',
                'group-has-[.returned-value-metric:nth-child(5)]/returned-value:flex-none',
                '@max-[28rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(3)]/returned-value:flex-none',
                '@max-[22rem]/returns-metric-card:group-has-[.returned-value-metric:nth-child(2)]/returned-value:flex-none',
              ].join(' ')}
            >
              <div className="flex min-w-0 items-baseline gap-1.5">
                <Text size="xlarge" weight="plus" className="whitespace-nowrap">
                  {formattedValue}
                </Text>
                {!codeIsVisible && (
                  <Text size="xsmall" className="text-ui-fg-muted">
                    {entry.currency_code.toUpperCase()}
                  </Text>
                )}
              </div>
              <PeriodComparisonLabel
                size="xsmall"
                comparison={comparison}
                percentage={entry.prev_percent / 100}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Helper functions to convert between DateRange and RangeValue<DateValue>
function utcDateToCalendarDate(date: Date): CalendarDate {
  return new CalendarDate(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
  );
}

function calendarDateFromValue(value: DateValue): CalendarDate {
  return new CalendarDate(value.year, value.month, value.day);
}

function dateRangeToRangeValue(
  dateRange: CalendarDateRange | undefined,
): RangeValue<DateValue> | null {
  if (!dateRange?.from) return null;
  return {
    start: dateRange.from,
    end: dateRange.to ? dateRange.to : dateRange.from,
  };
}

function rangeValueToDateRange(
  rangeValue: RangeValue<DateValue> | null,
): CalendarDateRange | undefined {
  if (!rangeValue) return undefined;
  return {
    from: calendarDateFromValue(rangeValue.start),
    to: rangeValue.end ? calendarDateFromValue(rangeValue.end) : undefined,
  };
}

function presetToDateRange(
  preset:
    | 'this-month'
    | 'last-month'
    | 'last-3-months'
    | 'quarter-to-date'
    | 'year-to-date'
    | 'last-year',
): CalendarDateRange {
  const today = utcToday();
  if (preset === 'quarter-to-date') {
    return {
      from: utcDateToCalendarDate(startOfUtcQuarter(today)),
      to: utcDateToCalendarDate(today),
    };
  }
  if (preset === 'year-to-date') {
    return {
      from: utcDateToCalendarDate(startOfUtcYear(today)),
      to: utcDateToCalendarDate(today),
    };
  }
  if (preset === 'last-year') {
    const from = startOfUtcYear(today, -1);
    return {
      from: utcDateToCalendarDate(from),
      to: utcDateToCalendarDate(addUtcDays(startOfUtcYear(today), -1)),
    };
  }
  if (preset === 'this-month') {
    return {
      from: utcDateToCalendarDate(startOfUtcMonth(today)),
      to: utcDateToCalendarDate(today),
    };
  }
  if (preset === 'last-month')
    return {
      from: utcDateToCalendarDate(startOfUtcMonth(today, -1)),
      to: utcDateToCalendarDate(endOfUtcMonth(today, -1)),
    };

  return {
    from: utcDateToCalendarDate(startOfUtcMonth(today, -3)),
    to: utcDateToCalendarDate(endOfUtcMonth(today, -1)),
  };
}

const DATE_RANGE_REGEX = /^(\d{4}-\d{2}-\d{2})-(\d{4}-\d{2}-\d{2})$/;

const AnalyticsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rangeParam = searchParams.get('range') || 'this-month';
  const comparison: DateComparison =
    searchParams.get('compare') === 'previous_year'
      ? 'previous_year'
      : 'previous_period';

  const date: CalendarDateRange | undefined = React.useMemo(() => {
    if (
      rangeParam === 'this-month' ||
      rangeParam === 'last-month' ||
      rangeParam === 'last-3-months' ||
      rangeParam === 'quarter-to-date' ||
      rangeParam === 'year-to-date' ||
      rangeParam === 'last-year'
    ) {
      return presetToDateRange(rangeParam);
    }

    const dates = rangeParam.match(DATE_RANGE_REGEX);
    if (dates) {
      const parsedFrom = parseDateOnly(dates[1]);
      const parsedTo = parseDateOnly(dates[2]);
      const from = parsedFrom && utcDateToCalendarDate(parsedFrom);
      const to = parsedTo && utcDateToCalendarDate(parsedTo);
      if (from && to) return { from, to };
    }

    return undefined;
  }, [rangeParam]);

  const productQuery = useProductAnalytics(date);
  const productVariantChart = React.useMemo(
    () =>
      buildProductVariantChart(productQuery.data?.productQuantitySold ?? []),
    [productQuery.data?.productQuantitySold],
  );
  const productVariantColors = productVariantChart.dataKeys.map(
    (_, index) =>
      productVariantPalette[index] ??
      `hsl(${Math.round(index * 137.508) % 360} 28% 50%)`,
  );

  const customerQuery = useCustomerAnalytics(date, comparison);
  const customerGroupsBySales = React.useMemo(
    () =>
      [...(customerQuery.data?.customer_group ?? [])].sort(
        (a, b) => b.total - a.total,
      ),
    [customerQuery.data?.customer_group],
  );

  const orderQuery = useOrderAnalytics(
    [
      'this-month',
      'last-month',
      'last-3-months',
      'quarter-to-date',
      'year-to-date',
      'last-year',
    ].includes(rangeParam)
      ? rangeParam
      : 'custom',
    date,
    comparison,
  );
  const currentAverageSalesPerCustomer = customerQuery.data?.total_customers
    ? (orderQuery.data?.total_sales ?? 0) / customerQuery.data.total_customers
    : 0;
  const previousAverageSalesPerCustomer = customerQuery.data
    ?.previous_total_customers
    ? (orderQuery.data?.previous_total_sales ?? 0) /
      customerQuery.data.previous_total_customers
    : 0;
  const averageSalesPerCustomerChange =
    previousAverageSalesPerCustomer > 0
      ? (currentAverageSalesPerCustomer - previousAverageSalesPerCustomer) /
        previousAverageSalesPerCustomer
      : null;

  const activeTab = searchParams.get('tab') || 'orders';
  const returnQuery = useReturnAnalytics(
    [
      'this-month',
      'last-month',
      'last-3-months',
      'quarter-to-date',
      'year-to-date',
      'last-year',
    ].includes(rangeParam)
      ? rangeParam
      : 'custom',
    date,
    comparison,
    { enabled: activeTab === 'returns' },
  );

  const someOrderCountsGreaterThanZero = orderQuery.data?.order_count?.some(
    (item) => item.count > 0 || item.previous_count > 0,
  );
  const someReturnCountsGreaterThanZero =
    returnQuery.data?.returns_over_time?.some((item) => item.count > 0);

  const someOrderSalesGreaterThanZero = orderQuery.data?.order_sales?.some(
    (item) => item.sales > 0 || item.previous_sales > 0,
  );

  const someTopSellingProductsGreaterThanZero =
    productQuery.data?.productQuantitySold?.some((item) => item.quantity > 0);

  const someCustomerCountsGreaterThanZero =
    customerQuery.data?.customer_count?.some(
      (item) =>
        (item.new_customers || 0) > 0 || (item.returning_customers || 0) > 0,
    );

  const updateDatePreset = React.useCallback(
    (preset: string) => {
      const params = new URLSearchParams(searchParams.toString());

      switch (preset) {
        case 'this-month':
          params.set('range', 'this-month');

          break;
        case 'last-month':
          params.set('range', 'last-month');
          break;
        case 'last-3-months':
          params.set('range', 'last-3-months');
          break;
        case 'quarter-to-date':
        case 'year-to-date':
        case 'last-year':
          params.set('range', preset);
          break;
        case 'custom':
        default:
          if (
            rangeParam === 'this-month' ||
            rangeParam === 'last-month' ||
            rangeParam === 'last-3-months' ||
            rangeParam === 'quarter-to-date' ||
            rangeParam === 'year-to-date' ||
            rangeParam === 'last-year'
          ) {
            const currentDate = presetToDateRange(rangeParam);
            params.set(
              'range',
              `${currentDate.from?.toString() || formatDateOnly(utcToday())}-${currentDate.to?.toString() || formatDateOnly(utcToday())}`,
            );
          }
          break;
      }
      setSearchParams(params);
    },
    [searchParams, rangeParam, setSearchParams],
  );

  const updateUrlParams = React.useCallback(
    (value?: CalendarDateRange) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value?.from && value?.to) {
        params.set('range', `${value.from.toString()}-${value.to.toString()}`);
      }
      setSearchParams(params);
    },
    [searchParams, setSearchParams],
  );

  // Handle date range changes and automatically switch to custom
  const handleDateRangeChange = React.useCallback(
    (value: RangeValue<DateValue> | null) => {
      const newDateRange = rangeValueToDateRange(value);
      updateUrlParams(newDateRange);
    },
    [updateUrlParams],
  );

  const renderCalendarCell = (calendarDate: CalendarDate) => (
    <CalendarCell
      date={calendarDate}
      className={(state) => {
        const isInSelectedRange =
          state.isSelected ||
          Boolean(
            date?.from &&
            date.to &&
            state.date.compare(date.from) >= 0 &&
            state.date.compare(date.to) <= 0,
          );
        const isRangeStart =
          state.isSelectionStart ||
          Boolean(date?.from && state.date.compare(date.from) === 0);
        const isRangeEnd =
          state.isSelectionEnd ||
          Boolean(date?.to && state.date.compare(date.to) === 0);
        const isRangeBoundary = isRangeStart || isRangeEnd;

        return clx(
          'flex size-9 cursor-pointer items-center justify-center rounded-md text-sm outline-hidden transition-colors hover:bg-ui-bg-base-hover focus-visible:shadow-borders-interactive-with-active',
          state.isOutsideMonth && !isInSelectedRange
            ? 'text-ui-fg-disabled'
            : 'text-ui-fg-base',
          state.isOutsideMonth && 'invisible',
          state.isUnavailable && 'cursor-default text-ui-fg-disabled',
          isInSelectedRange &&
            (isRangeBoundary
              ? 'bg-ui-fg-base text-ui-fg-on-color'
              : 'bg-ui-bg-base-pressed'),
          isRangeStart && 'rounded-l-md',
          isRangeEnd && 'rounded-r-md',
        );
      }}
    />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-4 border-b border-ui-border-base pb-4">
        <Heading level="h1">Analytics</Heading>

        <div className="flex flex-wrap gap-2">
          <div className="w-[170px]">
            <Select
              disabled={orderQuery.isLoading || productQuery.isLoading}
              defaultValue="this-month"
              value={
                [
                  'this-month',
                  'last-month',
                  'last-3-months',
                  'quarter-to-date',
                  'year-to-date',
                  'last-year',
                ].includes(rangeParam)
                  ? rangeParam
                  : 'custom'
              }
              onValueChange={updateDatePreset}
            >
              <Select.Trigger>
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="this-month">This Month</Select.Item>
                <Select.Item value="last-month">Last Month</Select.Item>
                <Select.Item value="last-3-months">Last 3 Months</Select.Item>
                <Select.Item value="quarter-to-date">
                  Quarter to Date
                </Select.Item>
                <Select.Item value="year-to-date">Year to Date</Select.Item>
                <Select.Item value="last-year">Last Year</Select.Item>
                <Select.Item value="custom">Custom</Select.Item>
              </Select.Content>
            </Select>
          </div>
          <DateRangePicker
            value={dateRangeToRangeValue(date)}
            onChange={handleDateRangeChange}
            isDisabled={orderQuery.isLoading || productQuery.isLoading}
            aria-label="Date range"
          >
            <Group className="group inline-flex h-8 min-w-[260px] items-center gap-2 rounded-md bg-ui-bg-field px-3 text-ui-fg-base shadow-borders-base transition-fg hover:bg-ui-bg-field-hover focus-within:shadow-borders-interactive-with-active disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-ui-bg-disabled disabled:text-ui-fg-disabled disabled:opacity-50">
              <CalendarIcon className="size-4 shrink-0 text-ui-fg-muted group-disabled:text-ui-fg-disabled" />
              <DateInput
                slot="start"
                className="flex min-w-0 flex-1 items-center txt-compact-small"
              >
                {(segment) => (
                  <DateSegment
                    segment={segment}
                    className="rounded-sm text-ui-fg-base outline-hidden caret-transparent focus:bg-ui-bg-subtle data-[placeholder]:text-ui-fg-muted"
                  />
                )}
              </DateInput>
              <span aria-hidden="true" className="px-1 text-ui-fg-muted">
                —
              </span>
              <DateInput
                slot="end"
                className="flex min-w-0 flex-1 items-center txt-compact-small"
              >
                {(segment) => (
                  <DateSegment
                    segment={segment}
                    className="rounded-sm text-ui-fg-base outline-hidden caret-transparent focus:bg-ui-bg-subtle data-placeholder:text-ui-fg-muted"
                  />
                )}
              </DateInput>
              <Button className="rounded-sm p-1 text-ui-fg-muted outline-hidden transition-colors hover:bg-ui-bg-base-hover hover:text-ui-fg-base focus-visible:shadow-borders-interactive-with-active">
                <ChevronDown className="size-4 shrink-0" />
              </Button>
            </Group>
            <Popover className="z-50 w-auto p-0 outline-hidden">
              <Dialog className="max-w-fit rounded-lg border border-ui-border-base bg-ui-bg-base p-4 text-ui-fg-base shadow-elevation-flyout outline-hidden">
                <RangeCalendar
                  className="w-fit"
                  visibleDuration={{ months: 2 }}
                >
                  <header className="mb-3 grid grid-cols-[32px_1fr_32px] items-center gap-2">
                    <Button
                      slot="previous"
                      className="rounded-md p-2 text-ui-fg-muted outline-hidden transition-colors hover:bg-ui-bg-base-hover hover:text-ui-fg-base focus-visible:shadow-borders-interactive-with-active"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <AriaHeading className="text-center text-sm font-semibold text-ui-fg-base" />
                    <Button
                      slot="next"
                      className="rounded-md p-2 text-ui-fg-muted outline-hidden transition-colors hover:bg-ui-bg-base-hover hover:text-ui-fg-base focus-visible:shadow-borders-interactive-with-active"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </header>
                  <div className="flex gap-4">
                    <CalendarGrid className="border-separate border-spacing-0.5">
                      {(calendarDate) => renderCalendarCell(calendarDate)}
                    </CalendarGrid>
                    <CalendarGrid
                      offset={{ months: 1 }}
                      className="border-separate border-spacing-0.5"
                    >
                      {(calendarDate) => renderCalendarCell(calendarDate)}
                    </CalendarGrid>
                  </div>
                </RangeCalendar>
              </Dialog>
            </Popover>
          </DateRangePicker>
          {activeTab !== 'products' && (
            <div className="w-[150px]">
              <Select
                value={comparison}
                onValueChange={(value) => {
                  const params = new URLSearchParams(searchParams.toString());
                  params.set('compare', value);
                  setSearchParams(params);
                }}
              >
                <Select.Trigger aria-label="Compare with">
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="previous_period">
                    Prior period
                  </Select.Item>
                  <Select.Item value="previous_year">Prior year</Select.Item>
                </Select.Content>
              </Select>
            </div>
          )}
        </div>
      </div>
      <Tabs
        value={searchParams.get('tab') || 'orders'}
        onValueChange={(value) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set('tab', value);
          setSearchParams(params);
        }}
      >
        <Tabs.List>
          <Tabs.Trigger
            value="orders"
            disabled={orderQuery.isLoading || productQuery.isLoading}
          >
            Orders
          </Tabs.Trigger>
          <Tabs.Trigger
            value="products"
            disabled={orderQuery.isLoading || productQuery.isLoading}
          >
            Products
          </Tabs.Trigger>
          <Tabs.Trigger
            value="customers"
            disabled={orderQuery.isLoading || productQuery.isLoading}
          >
            Customers
          </Tabs.Trigger>
          <Tabs.Trigger
            value="returns"
            disabled={orderQuery.isLoading || productQuery.isLoading}
          >
            Returns
          </Tabs.Trigger>
        </Tabs.List>
        <div className="mt-6">
          <Tabs.Content value="orders">
            <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div className="space-y-4 flex-1">
                <Container className="relative">
                  <ShoppingCart className="absolute right-6 top-4 text-ui-fg-muted" />
                  <Text size="small">Total Orders</Text>
                  {orderQuery.isLoading ? (
                    <SmallCardSkeleton />
                  ) : orderQuery.isError ? (
                    <MetricErrorState />
                  ) : (
                    <>
                      <Text size="xlarge" weight="plus">
                        {orderQuery.data?.total_orders || 0}
                      </Text>
                      <PeriodComparisonLabel
                        size="xsmall"
                        comparison={comparison}
                        percentage={
                          orderQuery.data?.prev_orders_percent == null
                            ? null
                            : orderQuery.data.prev_orders_percent / 100
                        }
                      />
                    </>
                  )}
                </Container>

                <ChartCard
                  title="Orders Over Time"
                  description="Total number of orders in the selected period"
                  className="min-w-0"
                >
                  <ChartStateWrapper
                    loadingVariant="line-comparison"
                    loadingAxisWidth={34}
                    isLoading={orderQuery.isLoading}
                    isError={orderQuery.isError}
                    errorMessage={orderQuery.error?.message}
                    isEmpty={
                      !orderQuery.data?.order_count ||
                      orderQuery.data.order_count.length === 0 ||
                      !someOrderCountsGreaterThanZero
                    }
                  >
                    <div className="h-[240px] w-full">
                      <LineChart
                        data={orderQuery.data?.order_count}
                        xAxisDataKey="name"
                        comparisonPeriod={orderQuery.data?.comparison_period}
                        series={[
                          {
                            dataKey: 'count',
                            period: 'current',
                          },
                          {
                            dataKey: 'previous_count',
                            period: 'previous',
                          },
                        ]}
                      />
                    </div>
                  </ChartStateWrapper>
                </ChartCard>
              </div>

              <div className="space-y-4 flex-1">
                <Container className="relative">
                  <ChartNoAxesCombined className="absolute right-6 text-ui-fg-muted top-4 size-[15px]" />
                  <Text size="small">Order Value</Text>
                  {orderQuery.isLoading ? (
                    <SmallCardSkeleton />
                  ) : orderQuery.isError ? (
                    <MetricErrorState />
                  ) : (
                    <>
                      <Text size="xlarge" weight="plus">
                        {new Intl.NumberFormat(undefined, {
                          style: 'currency',
                          currency: orderQuery.data?.currency_code || 'EUR',
                        }).format(orderQuery.data?.total_sales || 0)}
                      </Text>
                      <PeriodComparisonLabel
                        size="xsmall"
                        comparison={comparison}
                        percentage={
                          orderQuery.data?.prev_sales_percent == null
                            ? null
                            : orderQuery.data.prev_sales_percent / 100
                        }
                      />
                    </>
                  )}
                </Container>

                <ChartCard
                  title="Order Value Over Time"
                  description={`Final order totals in ${orderQuery.data?.currency_code || 'EUR'}, including discounts, shipping, tax and credits. Draft and canceled orders are excluded.`}
                  className="min-w-0"
                >
                  <ChartStateWrapper
                    loadingVariant="line-comparison"
                    loadingAxisWidth={56}
                    isLoading={orderQuery.isLoading}
                    isError={orderQuery.isError}
                    errorMessage={orderQuery.error?.message}
                    isEmpty={
                      !orderQuery.data?.order_sales ||
                      orderQuery.data.order_sales.length === 0 ||
                      !someOrderSalesGreaterThanZero
                    }
                  >
                    <div className="h-[240px] w-full">
                      <LineChart
                        data={orderQuery.data?.order_sales ?? []}
                        xAxisDataKey="name"
                        comparisonPeriod={orderQuery.data?.comparison_period}
                        series={[
                          {
                            dataKey: 'sales',
                            period: 'current',
                          },
                          {
                            dataKey: 'previous_sales',
                            period: 'previous',
                          },
                        ]}
                        yAxisTickFormatter={(value) =>
                          new Intl.NumberFormat(undefined, {
                            style: 'currency',
                            currency: orderQuery.data?.currency_code || 'EUR',
                            maximumFractionDigits: 0,
                          }).format(
                            typeof value === 'number'
                              ? value
                              : typeof value === 'string'
                                ? Number(value)
                                : 0,
                          )
                        }
                      />
                    </div>
                  </ChartStateWrapper>
                </ChartCard>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div className="flex-1">
                <ChartCard
                  title="Top Regions by Order Value"
                  description="Final order totals by region for the selected period"
                  className="min-w-0"
                >
                  <ChartStateWrapper
                    loadingVariant="bar"
                    isLoading={orderQuery.isLoading}
                    isError={orderQuery.isError}
                    errorMessage={orderQuery.error?.message}
                    isEmpty={
                      !orderQuery.data?.regions ||
                      orderQuery.data.regions.length === 0
                    }
                  >
                    <div className="h-[240px] w-full">
                      <BarChart
                        data={orderQuery.data?.regions ?? []}
                        xAxisDataKey="name"
                        yAxisDataKey="sales"
                        yAxisTickFormatter={(value) =>
                          new Intl.NumberFormat(undefined, {
                            style: 'currency',
                            currency: orderQuery.data?.currency_code || 'EUR',
                            maximumFractionDigits: 0,
                          }).format(
                            typeof value === 'number'
                              ? value
                              : typeof value === 'string'
                                ? Number(value)
                                : 0,
                          )
                        }
                      />
                    </div>
                  </ChartStateWrapper>
                </ChartCard>
              </div>
              <div className="flex-1">
                <ChartCard
                  title="Order Status Breakdown"
                  description="Distribution of orders by status in the selected period"
                  className="min-w-0"
                >
                  <ChartStateWrapper
                    loadingVariant="donut"
                    isLoading={orderQuery.isLoading}
                    isError={orderQuery.isError}
                    errorMessage={orderQuery.error?.message}
                    isEmpty={
                      !orderQuery.data?.statuses ||
                      orderQuery.data.statuses.length === 0
                    }
                  >
                    <div className="h-[240px] w-full">
                      <PieChart
                        data={orderQuery.data?.statuses}
                        dataKey="count"
                      />
                    </div>
                  </ChartStateWrapper>
                </ChartCard>
              </div>
            </div>
          </Tabs.Content>

          <Tabs.Content value="products">
            <ChartCard
              title="Top-Selling Products"
              description="Units sold by product, split by variant"
              className="mb-4"
            >
              <ChartStateWrapper
                loadingVariant="bar-horizontal-stacked"
                isLoading={productQuery.isLoading}
                isError={productQuery.isError}
                errorMessage={productQuery.error?.message}
                height={340}
                isEmpty={
                  !productQuery.data?.productQuantitySold ||
                  productQuery.data.productQuantitySold.length === 0 ||
                  !someTopSellingProductsGreaterThanZero
                }
              >
                <div className="w-full" style={{ height: 340 }}>
                  <StackedBarChart
                    data={productVariantChart.data}
                    xAxisDataKey="productTitle"
                    dataKeys={productVariantChart.dataKeys}
                    isHorizontal
                    seriesNames={productVariantChart.seriesNames}
                    seriesColors={productVariantColors}
                  />
                </div>
              </ChartStateWrapper>
            </ChartCard>
            <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
              <div className="min-w-0">
                {productQuery.isLoading ? (
                  <ChartCard
                    title="Out-of-Stock Variants"
                    description="Products with zero inventory"
                    flushContent
                    contentClassName="[&>div>div]:border-y-0"
                  >
                    <ProductsTableSkeleton />
                  </ChartCard>
                ) : productQuery.isError ? (
                  <TableErrorState
                    title="Out-of-Stock Variants"
                    onRetry={() => void productQuery.refetch()}
                  />
                ) : (
                  <ProductsTable
                    title="Out-of-Stock Variants"
                    description="Products with zero inventory"
                    products={
                      productQuery.data?.lowStockVariants?.filter(
                        (product) => product.inventoryQuantity === 0,
                      ) || []
                    }
                  />
                )}
              </div>
              <div className="min-w-0">
                {productQuery.isLoading ? (
                  <ChartCard
                    title="Low Stock Variants"
                    description="Products with inventory below threshold"
                    flushContent
                    contentClassName="[&>div>div]:border-y-0"
                  >
                    <ProductsTableSkeleton />
                  </ChartCard>
                ) : productQuery.isError ? (
                  <TableErrorState
                    title="Low Stock Variants"
                    onRetry={() => void productQuery.refetch()}
                  />
                ) : (
                  <ProductsTable
                    title="Low Stock Variants"
                    description="Products with inventory below threshold"
                    products={
                      productQuery.data?.lowStockVariants?.filter(
                        (product) => product.inventoryQuantity > 0,
                      ) || []
                    }
                  />
                )}
              </div>
            </div>
          </Tabs.Content>
          <Tabs.Content value="customers">
            <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
              <Container className="relative">
                <User className="absolute right-6 top-4 text-ui-fg-muted" />
                <Text size="small">Total Customers</Text>
                {customerQuery.isLoading ? (
                  <SmallCardSkeleton />
                ) : customerQuery.isError ? (
                  <MetricErrorState />
                ) : (
                  <>
                    <Text size="xlarge" weight="plus">
                      {customerQuery.data?.total_customers || 0}
                    </Text>
                    <PeriodComparisonLabel
                      size="xsmall"
                      comparison={comparison}
                      percentage={
                        (customerQuery.data?.prev_total_customers_percent ??
                          0) / 100
                      }
                    />
                  </>
                )}
              </Container>
              <Container className="relative">
                <User className="absolute right-6 top-4 text-ui-fg-muted" />
                <Text size="small">New Customers</Text>
                {customerQuery.isLoading ? (
                  <SmallCardSkeleton />
                ) : customerQuery.isError ? (
                  <MetricErrorState />
                ) : (
                  <>
                    <Text size="xlarge" weight="plus">
                      {customerQuery.data?.new_customers || 0}
                    </Text>
                    <PeriodComparisonLabel
                      size="xsmall"
                      comparison={comparison}
                      percentage={
                        (customerQuery.data?.prev_new_customers_percent ?? 0) /
                        100
                      }
                    />
                  </>
                )}
              </Container>
              <Container className="relative">
                <User className="absolute right-6 top-4 size-[15px] text-ui-fg-muted" />
                <Text size="small">Returning Customers</Text>
                {customerQuery.isLoading ? (
                  <SmallCardSkeleton />
                ) : customerQuery.isError ? (
                  <MetricErrorState />
                ) : (
                  <>
                    <Text size="xlarge" weight="plus">
                      {customerQuery.data?.returning_customers || 0}
                    </Text>
                    <PeriodComparisonLabel
                      size="xsmall"
                      comparison={comparison}
                      percentage={
                        (customerQuery.data?.prev_returning_customers_percent ??
                          0) / 100
                      }
                    />
                  </>
                )}
              </Container>
              <Container className="relative">
                <ChartNoAxesCombined className="absolute right-6 top-4 text-ui-fg-muted" />
                <Text size="small">Average Order Value per Customer</Text>
                {customerQuery.isLoading || orderQuery.isLoading ? (
                  <SmallCardSkeleton />
                ) : customerQuery.isError || orderQuery.isError ? (
                  <MetricErrorState />
                ) : (
                  <>
                    <Text size="xlarge" weight="plus">
                      {new Intl.NumberFormat(undefined, {
                        currency: customerQuery.data?.currency_code || 'EUR',
                        style: 'currency',
                      }).format(currentAverageSalesPerCustomer)}
                    </Text>
                    <PeriodComparisonLabel
                      size="xsmall"
                      comparison={comparison}
                      percentage={averageSalesPerCustomerChange}
                    />
                  </>
                )}
              </Container>
            </div>
            <div className="flex max-md:flex-col gap-4 mb-4">
              <div className="flex-1">
                <ChartCard
                  title="New vs. Returning Customers"
                  description="Distribution of new and returning customers in the selected period"
                  className="min-w-0"
                >
                  <ChartStateWrapper
                    height={320}
                    loadingVariant="bar-stacked"
                    isLoading={customerQuery.isLoading}
                    isError={customerQuery.isError}
                    errorMessage={customerQuery.error?.message}
                    isEmpty={
                      !customerQuery.data?.customer_count ||
                      customerQuery.data.customer_count.length === 0 ||
                      !someCustomerCountsGreaterThanZero
                    }
                  >
                    <div className="h-[320px] w-full">
                      <StackedBarChart
                        data={customerQuery.data?.customer_count ?? []}
                        xAxisDataKey="name"
                        dataKeys={['new_customers', 'returning_customers']}
                      />
                    </div>
                  </ChartStateWrapper>
                </ChartCard>
              </div>
              <div className="flex-1">
                <ChartCard
                  title="Top Customer Groups by Order Value"
                  description="Final order totals by customer group for the selected period"
                  className="min-w-0"
                >
                  <ChartStateWrapper
                    height={320}
                    loadingVariant="bar-horizontal"
                    isLoading={customerQuery.isLoading}
                    isError={customerQuery.isError}
                    errorMessage={customerQuery.error?.message}
                    isEmpty={
                      !customerQuery.data?.customer_group ||
                      customerQuery.data.customer_group.length === 0
                    }
                  >
                    <div className="h-[320px] w-full">
                      <BarChart
                        data={customerGroupsBySales}
                        xAxisDataKey="name"
                        yAxisDataKey="total"
                        isHorizontal
                        yAxisTickFormatter={(value) =>
                          new Intl.NumberFormat(undefined, {
                            style: 'currency',
                            currency:
                              customerQuery.data?.currency_code || 'EUR',
                            maximumFractionDigits: 0,
                          }).format(
                            typeof value === 'number'
                              ? value
                              : typeof value === 'string'
                                ? Number(value)
                                : 0,
                          )
                        }
                      />
                    </div>
                  </ChartStateWrapper>
                </ChartCard>
              </div>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-4">
              <div className="min-w-0">
                {customerQuery.isLoading ? (
                  <ChartCard
                    title="Top Customers by Order Value"
                    description="Customers ranked by final order totals in the selected period"
                    flushContent
                    contentClassName="[&>div>div]:border-y-0"
                  >
                    <CustomersTableSkeleton />
                  </ChartCard>
                ) : customerQuery.isError ? (
                  <TableErrorState
                    title="Top Customers by Order Value"
                    onRetry={() => void customerQuery.refetch()}
                  />
                ) : (
                  <CustomersTable
                    title="Top Customers by Order Value"
                    description="Customers ranked by final order totals in the selected period"
                    customers={customerQuery.data?.customer_sales || []}
                    currencyCode={customerQuery.data?.currency_code || 'EUR'}
                  />
                )}
              </div>
            </div>
          </Tabs.Content>
          <Tabs.Content value="returns">
            <div className="mb-4 grid min-w-0 grid-cols-1 items-stretch gap-4 md:grid-cols-4">
              <Container className="@container/returns-metric-card relative flex min-w-0 flex-col pb-4">
                <ArrowUturnLeft className="absolute right-6 top-4 text-ui-fg-muted" />
                <Text size="small">Total Returns</Text>
                {returnQuery.isLoading ? (
                  <SmallCardSkeleton />
                ) : returnQuery.isError ? (
                  <MetricErrorState />
                ) : (
                  <>
                    <Text size="xlarge" weight="plus">
                      {returnQuery.data?.total_returns ?? 0}
                    </Text>
                    <PeriodComparisonLabel
                      size="xsmall"
                      comparison={comparison}
                      percentage={
                        (returnQuery.data?.prev_returns_percent ?? 0) / 100
                      }
                    />
                  </>
                )}
              </Container>
              <Container className="@container/returns-metric-card relative flex min-w-0 flex-col pb-4">
                <ReceiptPercent className="absolute right-6 top-4 text-ui-fg-muted" />
                <Text size="small">Return Rate</Text>
                {returnQuery.isLoading ? (
                  <SmallCardSkeleton />
                ) : returnQuery.isError ? (
                  <MetricErrorState />
                ) : (
                  <>
                    <Text size="xlarge" weight="plus">
                      {returnQuery.data?.return_rate ?? 0}%
                    </Text>
                    <PeriodComparisonLabel
                      size="xsmall"
                      comparison={comparison}
                      percentage={
                        (returnQuery.data?.prev_return_rate_percent ?? 0) / 100
                      }
                    />
                  </>
                )}
              </Container>
              <Container className="@container/returns-metric-card relative col-span-1 flex min-w-0 flex-col pb-4 md:col-span-2">
                {returnQuery.isLoading ? (
                  <>
                    <Text size="small">Returned Value</Text>
                    <SmallCardSkeleton />
                  </>
                ) : returnQuery.isError ? (
                  <>
                    <Text size="small">Returned Value</Text>
                    <MetricErrorState />
                  </>
                ) : (
                  <ReturnedValueMetrics
                    entries={returnQuery.data?.returned_value ?? []}
                    comparison={comparison}
                  />
                )}
              </Container>
            </div>
            <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
              <ChartCard
                title="Returns Over Time"
                description="Number of returns created in the selected period"
                className="min-w-0"
              >
                <ChartStateWrapper
                  loadingVariant="line"
                  isLoading={returnQuery.isLoading}
                  isError={returnQuery.isError}
                  errorMessage={returnQuery.error?.message}
                  isEmpty={
                    !returnQuery.data?.returns_over_time?.length ||
                    !someReturnCountsGreaterThanZero
                  }
                >
                  <div className="h-[240px] w-full">
                    <LineChart
                      data={returnQuery.data?.returns_over_time ?? []}
                      xAxisDataKey="name"
                      yAxisDataKey="count"
                    />
                  </div>
                </ChartStateWrapper>
              </ChartCard>
              <ChartCard
                title="Return Reasons"
                description="Returned quantity by reason in the selected period"
                className="min-w-0"
              >
                <ChartStateWrapper
                  loadingVariant="bar"
                  isLoading={returnQuery.isLoading}
                  isError={returnQuery.isError}
                  errorMessage={returnQuery.error?.message}
                  isEmpty={!returnQuery.data?.reasons?.length}
                >
                  <div className="h-[240px] w-full">
                    <BarChart
                      data={returnQuery.data?.reasons ?? []}
                      xAxisDataKey="name"
                      yAxisDataKey="quantity"
                      useStableColors
                      colorKeyField="name"
                    />
                  </div>
                </ChartStateWrapper>
              </ChartCard>
            </div>
            {returnQuery.isLoading ? (
              <ChartCard
                title="Most-Returned Products"
                description="Returned variants from orders placed in the selected period"
                flushContent
                contentClassName="[&>div>div]:border-y-0"
              >
                <ReturnedProductsTableSkeleton />
              </ChartCard>
            ) : returnQuery.isError ? (
              <TableErrorState
                title="Most-Returned Products"
                onRetry={() => void returnQuery.refetch()}
              />
            ) : (
              <ReturnedProductsTable
                products={
                  returnQuery.data?.returned_variants ?? NO_RETURNED_VARIANTS
                }
                title="Most-Returned Products"
                description="Returned variants from orders placed in the selected period"
              />
            )}
          </Tabs.Content>
        </div>
      </Tabs>
    </div>
  );
};

export const config = defineRouteConfig({
  label: 'Analytics',
  icon: ChartBar,
});

export default AnalyticsPage;
