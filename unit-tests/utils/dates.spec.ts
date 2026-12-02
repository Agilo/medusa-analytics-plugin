import { CalendarDate } from '@internationalized/date';
import {
  addUtcDays,
  differenceInUtcDays,
  endOfUtcMonth,
  formatDateOnly,
  isDateOnly,
  parseDateOnly,
  startOfUtcDay,
  startOfUtcMonth,
  utcToday,
} from '../../src/utils/dates';
import { formatAnalyticsDate } from '../../src/admin/lib/data/date-range';

const TIME_ZONES = [
  'UTC',
  'America/Los_Angeles',
  'Europe/Zagreb',
  'Pacific/Kiritimati',
];
const ORIGINAL_TZ = process.env.TZ;

afterAll(() => {
  process.env.TZ = ORIGINAL_TZ;
});

describe.each(TIME_ZONES)('date-only helpers in %s', (timeZone) => {
  beforeAll(() => {
    process.env.TZ = timeZone;
  });

  describe('parseDateOnly', () => {
    it('parses a date as UTC midnight', () => {
      expect(parseDateOnly('2024-03-01')?.toISOString()).toBe(
        '2024-03-01T00:00:00.000Z',
      );
    });

    it('accepts a leap day', () => {
      expect(parseDateOnly('2024-02-29')?.toISOString()).toBe(
        '2024-02-29T00:00:00.000Z',
      );
    });

    it.each([
      '2023-02-29',
      '2024-02-30',
      '2024-13-01',
      '2024-00-10',
      '2024-1-1',
      '2024-01-01T00:00:00Z',
      'abc',
      '',
    ])('rejects %p', (value) => {
      expect(parseDateOnly(value)).toBeNull();
      expect(isDateOnly(value)).toBe(false);
    });
  });

  describe('formatDateOnly', () => {
    it('round-trips with parseDateOnly', () => {
      for (const value of ['2024-01-01', '2024-02-29', '2024-12-31']) {
        expect(formatDateOnly(parseDateOnly(value)!)).toBe(value);
      }
    });

    it('uses the UTC day of a timestamp', () => {
      expect(formatDateOnly(new Date('2024-06-15T23:30:00Z'))).toBe(
        '2024-06-15',
      );
      expect(formatDateOnly(new Date('2024-06-15T00:30:00Z'))).toBe(
        '2024-06-15',
      );
    });
  });

  describe('analytics date serialization', () => {
    it('serializes picker dates and UTC widget dates without timezone shifts', () => {
      for (const value of ['2024-01-01', '2024-06-15', '2024-12-31']) {
        const [year, month, day] = value.split('-').map(Number);
        expect(formatAnalyticsDate(new CalendarDate(year, month, day))).toBe(
          value,
        );
        expect(formatAnalyticsDate(new Date(`${value}T00:00:00.000Z`))).toBe(
          value,
        );
      }
    });
  });

  it('startOfUtcDay and utcToday drop the time of day', () => {
    const now = new Date('2024-06-15T23:30:00Z');
    expect(startOfUtcDay(now).toISOString()).toBe('2024-06-15T00:00:00.000Z');
    expect(utcToday(now).toISOString()).toBe('2024-06-15T00:00:00.000Z');
  });

  it('addUtcDays crosses months and years', () => {
    expect(formatDateOnly(addUtcDays(parseDateOnly('2024-12-31')!, 1))).toBe(
      '2025-01-01',
    );
    expect(formatDateOnly(addUtcDays(parseDateOnly('2024-03-01')!, -1))).toBe(
      '2024-02-29',
    );
  });

  it('startOfUtcMonth and endOfUtcMonth handle offsets across years', () => {
    const date = new Date('2025-01-15T12:00:00Z');
    expect(formatDateOnly(startOfUtcMonth(date))).toBe('2025-01-01');
    expect(formatDateOnly(endOfUtcMonth(date))).toBe('2025-01-31');
    expect(formatDateOnly(startOfUtcMonth(date, -1))).toBe('2024-12-01');
    expect(formatDateOnly(endOfUtcMonth(date, -1))).toBe('2024-12-31');
    expect(formatDateOnly(endOfUtcMonth(date, -11))).toBe('2024-02-29');
  });

  it('differenceInUtcDays counts calendar days', () => {
    expect(
      differenceInUtcDays(
        parseDateOnly('2024-03-31')!,
        parseDateOnly('2024-03-01')!,
      ),
    ).toBe(30);
    // Spans the US and EU daylight saving changes.
    expect(
      differenceInUtcDays(
        parseDateOnly('2024-04-01')!,
        parseDateOnly('2024-03-01')!,
      ),
    ).toBe(31);
  });
});
