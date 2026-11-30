import {
  adminOrdersListQuerySchema,
  formatZodIssues,
  calculateDateRangeMethod,
  getAllDateGroupingKeys,
  getDateGroupingKey,
  getPercentChange,
  getWeekRangeKeyForDate,
} from '../../src/utils/orders';

describe('getPercentChange', () => {
  it('returns 0 when both values are 0', () => {
    expect(getPercentChange(0, 0)).toBe(0);
  });

  it('returns 100 when the previous value is 0 and the current one is not', () => {
    expect(getPercentChange(5, 0)).toBe(100);
  });

  it('returns the relative increase', () => {
    expect(getPercentChange(3, 2)).toBe(50);
  });

  it('returns the relative decrease', () => {
    expect(getPercentChange(1, 4)).toBe(-75);
  });

  it('rounds to 2 decimals', () => {
    expect(getPercentChange(1, 3)).toBe(-66.67);
  });
});

describe('adminOrdersListQuerySchema + formatZodIssues', () => {
  it('accepts a preset', () => {
    expect(
      adminOrdersListQuerySchema.safeParse({ preset: 'this-month' }).success,
    ).toBe(true);
  });

  it('accepts a custom range with both dates', () => {
    expect(
      adminOrdersListQuerySchema.safeParse({
        preset: 'custom',
        date_from: '2024-01-01',
        date_to: '2024-01-31',
      }).success,
    ).toBe(true);
  });

  it('rejects an unknown preset with a readable message', () => {
    const result = adminOrdersListQuerySchema.safeParse({ preset: 'nope' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(typeof formatZodIssues(result.error)).toBe('string');
      expect(formatZodIssues(result.error).length).toBeGreaterThan(0);
    }
  });

  it('rejects a custom range without dates', () => {
    expect(
      adminOrdersListQuerySchema.safeParse({ preset: 'custom' }).success,
    ).toBe(false);
  });

  it('joins several issues', () => {
    expect(
      formatZodIssues({ issues: [{ message: 'a' }, { message: 'b' }] }),
    ).toBe('a, b');
  });
});

const TIME_ZONES = ['UTC', 'America/Los_Angeles', 'Pacific/Kiritimati'];
const ORIGINAL_TZ = process.env.TZ;

afterAll(() => {
  process.env.TZ = ORIGINAL_TZ;
});

describe.each(TIME_ZONES)('date utils in %s', (timeZone) => {
  beforeAll(() => {
    process.env.TZ = timeZone;
  });

  describe('getWeekRangeKeyForDate', () => {
    it('returns correct week key for mid-week date', () => {
      const key = getWeekRangeKeyForDate(
        new Date('2024-06-05'),
        '2024-06-01',
        '2024-06-30',
      );
      expect(key).toBe('1.-7.6');
    });
    it('returns correct week key for start-week date', () => {
      const key = getWeekRangeKeyForDate(
        new Date('2024-06-01'),
        '2024-06-01',
        '2024-06-30',
      );
      expect(key).toBe('1.-7.6');
    });
    it('returns correct week key for end-week date', () => {
      const key = getWeekRangeKeyForDate(
        new Date('2024-06-07'),
        '2024-06-01',
        '2024-06-30',
      );
      expect(key).toBe('1.-7.6');
    });

    it('falls back if outside range', () => {
      const key = getWeekRangeKeyForDate(
        new Date('2020-01-01'),
        '2024-06-01',
        '2024-06-30',
      );
      expect(key).toBe('2020-01-01');
    });
    it('returns correct key when week spans across two months', () => {
      const key = getWeekRangeKeyForDate(
        new Date('2024-04-30'),
        '2024-04-29',
        '2024-05-30',
      );
      expect(key).toBe('29.4-5.5');
    });
  });

  describe('getDateGroupingKey', () => {
    describe('for mid-month day', () => {
      const date = new Date('2024-06-15');

      it('returns correct day key', () => {
        expect(getDateGroupingKey(date, 'day')).toBe('2024-06-15');
      });

      it('returns correct month key', () => {
        expect(getDateGroupingKey(date, 'month')).toBe('2024-06');
      });

      it('returns correct week key', () => {
        const key = getDateGroupingKey(
          date,
          'week',
          '2024-06-01',
          '2024-06-30',
        );
        expect(key).toBe('15.-21.6');
      });
    });
    describe('for start-month day', () => {
      const date = new Date('2024-06-01');

      it('returns correct day key', () => {
        expect(getDateGroupingKey(date, 'day')).toBe('2024-06-01');
      });

      it('returns correct month key', () => {
        expect(getDateGroupingKey(date, 'month')).toBe('2024-06');
      });

      it('returns correct week key', () => {
        const key = getDateGroupingKey(
          date,
          'week',
          '2024-06-01',
          '2024-06-30',
        );
        expect(key).toMatch('1.-7.6');
      });
    });
    describe('for end-month day', () => {
      const date = new Date('2024-06-30');

      it('returns correct day key', () => {
        expect(getDateGroupingKey(date, 'day')).toBe('2024-06-30');
      });

      it('returns correct month key', () => {
        expect(getDateGroupingKey(date, 'month')).toBe('2024-06');
      });

      it('returns correct week key', () => {
        const key = getDateGroupingKey(
          date,
          'week',
          '2024-06-01',
          '2024-06-30',
        );
        expect(key).toMatch('29.-30.6');
      });
    });
  });

  describe('getAllDateGroupingKeys', () => {
    it('returns daily keys for range', () => {
      const result = getAllDateGroupingKeys('day', '2024-06-01', '2024-06-03');
      expect(result).toEqual(['2024-06-01', '2024-06-02', '2024-06-03']);
    });

    it('returns monthly keys for range', () => {
      const result = getAllDateGroupingKeys(
        'month',
        '2024-04-01',
        '2024-06-01',
      );
      expect(result).toEqual(['2024-04', '2024-05', '2024-06']);
    });

    it('returns week keys for range', () => {
      const result = getAllDateGroupingKeys('week', '2024-06-01', '2024-06-15');
      expect(result).toEqual(['1.-7.6', '8.-14.6', '15.6']);
    });

    it('returns week keys across months', () => {
      expect(
        getAllDateGroupingKeys('week', '2024-04-29', '2024-05-12'),
      ).toEqual(['29.4-5.5', '6.-12.5']);
    });

    it('returns monthly keys across a year boundary', () => {
      expect(
        getAllDateGroupingKeys('month', '2024-11-15', '2025-02-01'),
      ).toEqual(['2024-11', '2024-12', '2025-01', '2025-02']);
    });

    it('matches the key of a timestamp in the range', () => {
      const keys = getAllDateGroupingKeys('day', '2024-06-01', '2024-06-30');
      expect(keys).toHaveLength(30);
      expect(keys).toContain(
        getDateGroupingKey(new Date('2024-06-30T23:30:00Z'), 'day'),
      );
    });
  });

  describe('getDateGroupingKey for a timestamp late in the UTC day', () => {
    const date = new Date('2024-06-15T23:30:00Z');

    it('uses the UTC day', () => {
      expect(getDateGroupingKey(date, 'day')).toBe('2024-06-15');
    });

    it('uses the UTC week', () => {
      expect(getDateGroupingKey(date, 'week', '2024-06-01', '2024-06-30')).toBe(
        '15.-21.6',
      );
    });

    it('uses the UTC month at a month boundary', () => {
      expect(
        getDateGroupingKey(new Date('2024-06-30T23:30:00Z'), 'month'),
      ).toBe('2024-06');
    });
  });

  describe('calculateDateRangeMethod.custom', () => {
    it('keeps the requested days and uses the same number of days before them as the previous range', () => {
      const { current, previous, days } = calculateDateRangeMethod.custom({
        preset: 'custom',
        date_from: '2024-03-01',
        date_to: '2024-03-31',
      });
      expect(current.start.toISOString()).toBe('2024-03-01T00:00:00.000Z');
      expect(current.end.toISOString()).toBe('2024-03-31T00:00:00.000Z');
      expect(days).toBe(31);
      expect(previous.start.toISOString()).toBe('2024-01-30T00:00:00.000Z');
      expect(previous.end.toISOString()).toBe('2024-02-29T00:00:00.000Z');
    });

    it('handles a single day', () => {
      const { previous, days } = calculateDateRangeMethod.custom({
        preset: 'custom',
        date_from: '2024-01-01',
        date_to: '2024-01-01',
      });
      expect(days).toBe(1);
      expect(previous.start.toISOString()).toBe('2023-12-31T00:00:00.000Z');
      expect(previous.end.toISOString()).toBe('2023-12-31T00:00:00.000Z');
    });
  });

  describe('calculateDateRangeMethod presets', () => {
    beforeEach(() => {
      jest.useFakeTimers({ now: new Date('2025-01-31T23:30:00Z') });
    });
    afterEach(() => {
      jest.useRealTimers();
    });

    it('this-month is the current UTC month', () => {
      const { current, previous, days } = calculateDateRangeMethod[
        'this-month'
      ]({ preset: 'this-month' });
      expect(current.start.toISOString()).toBe('2025-01-01T00:00:00.000Z');
      expect(current.end.toISOString()).toBe('2025-01-31T00:00:00.000Z');
      expect(previous.start.toISOString()).toBe('2024-12-01T00:00:00.000Z');
      expect(previous.end.toISOString()).toBe('2024-12-31T00:00:00.000Z');
      expect(days).toBe(31);
    });

    it('last-3-months covers the three full UTC months before this one', () => {
      const { current, previous } = calculateDateRangeMethod['last-3-months']({
        preset: 'last-3-months',
      });
      expect(current.start.toISOString()).toBe('2024-10-01T00:00:00.000Z');
      expect(current.end.toISOString()).toBe('2024-12-31T00:00:00.000Z');
      expect(previous.start.toISOString()).toBe('2024-07-01T00:00:00.000Z');
      expect(previous.end.toISOString()).toBe('2024-09-30T00:00:00.000Z');
    });
  });
});

describe('adminOrdersListQuerySchema date validation', () => {
  it.each(['2024-13-01', '2024-02-30', '01-03-2024', '2024-03-01T00:00:00Z'])(
    'rejects date_from=%p',
    (date_from) => {
      expect(
        adminOrdersListQuerySchema.safeParse({
          preset: 'custom',
          date_from,
          date_to: '2024-03-31',
        }).success,
      ).toBe(false);
    },
  );
});
