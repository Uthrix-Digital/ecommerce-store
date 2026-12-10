import { describe, expect, it } from '@jest/globals';
import {
  addMonths,
  bucketFor,
  bucketLabel,
  bucketStarts,
  formatPeriodRange,
  isValidDate,
  MAX_RANGE_DAYS,
  parsePeriod,
  startOfWeek,
  zonedMidnight,
  zonedToday,
} from '@/features/dashboard/period';

const TZ = 'Asia/Colombo'; // UTC+05:30, no DST
// 10 Dec 2026, 20:00 UTC = 11 Dec 2026, 01:30 in Colombo
const NOW = new Date('2026-12-10T20:00:00Z');

describe('date helpers', () => {
  it('validates calendar dates', () => {
    expect(isValidDate('2026-02-28')).toBe(true);
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('2026-2-3')).toBe(false);
    expect(isValidDate(undefined)).toBe(false);
  });

  it('adds months from the first of a month', () => {
    expect(addMonths('2026-12-01', 1)).toBe('2027-01-01');
    expect(addMonths('2026-03-01', -11)).toBe('2025-04-01');
  });

  it('starts weeks on Monday', () => {
    expect(startOfWeek('2026-12-10')).toBe('2026-12-07'); // Thursday
    expect(startOfWeek('2026-12-13')).toBe('2026-12-07'); // Sunday
    expect(startOfWeek('2026-12-07')).toBe('2026-12-07');
  });

  it('converts local midnight to UTC', () => {
    expect(zonedMidnight('2026-12-11', TZ).toISOString()).toBe(
      '2026-12-10T18:30:00.000Z'
    );
    expect(zonedMidnight('2026-07-01', 'Europe/London').toISOString()).toBe(
      '2026-06-30T23:00:00.000Z'
    );
  });

  it("uses the business time zone's date for today", () => {
    expect(zonedToday(NOW, TZ)).toBe('2026-12-11');
    expect(zonedToday(NOW, 'UTC')).toBe('2026-12-10');
  });
});

describe('parsePeriod', () => {
  it('defaults to the last 30 days, today included', () => {
    const p = parsePeriod({}, NOW, TZ);
    expect(p.key).toBe('30d');
    expect(p.startDate).toBe('2026-11-12');
    expect(p.endDate).toBe('2026-12-12');
    expect(p.days).toBe(30);
    expect(p.bucket).toBe('day');
    expect(p.from.toISOString()).toBe('2026-11-11T18:30:00.000Z');
  });

  it('compares with the window of the same length just before', () => {
    const p = parsePeriod({ range: '7d' }, NOW, TZ);
    expect(p.previous.startDate).toBe('2026-11-28');
    expect(p.previous.endDate).toBe(p.startDate);
    expect(p.previous.days).toBe(7);
  });

  it.each([
    ['mtd', '2026-12-01', '2026-12-12'],
    ['last-month', '2026-11-01', '2026-12-01'],
    ['ytd', '2026-01-01', '2026-12-12'],
    ['12m', '2026-01-01', '2026-12-12'],
    ['90d', '2026-09-13', '2026-12-12'],
  ])('reads %s', (range, start, end) => {
    const p = parsePeriod({ range }, NOW, TZ);
    expect([p.startDate, p.endDate]).toEqual([start, end]);
  });

  it('reads a custom range with an inclusive end date', () => {
    const p = parsePeriod(
      { range: 'custom', from: '2026-02-01', to: '2026-04-30' },
      NOW,
      TZ
    );
    expect(p.key).toBe('custom');
    expect(p.endDate).toBe('2026-05-01');
    expect(p.bucket).toBe('week');
  });

  it.each([
    [{ range: 'custom', from: '2026-05-01', to: '2026-04-01' }],
    [{ range: 'custom', from: 'nope', to: '2026-04-01' }],
    [{ range: 'custom', from: '2020-01-01', to: '2026-01-01' }],
    [{ range: 'forever' }],
  ])('falls back to the default for %j', (params) => {
    expect(parsePeriod(params, NOW, TZ).key).toBe('30d');
  });

  it('caps custom ranges', () => {
    expect(MAX_RANGE_DAYS).toBeGreaterThan(366);
  });
});

describe('buckets', () => {
  it('picks a bucket size from the length', () => {
    expect(bucketFor(7)).toBe('day');
    expect(bucketFor(31)).toBe('day');
    expect(bucketFor(90)).toBe('week');
    expect(bucketFor(365)).toBe('month');
  });

  it('lists every bucket, aligned to its start', () => {
    expect(
      bucketStarts({ startDate: '2026-12-09', endDate: '2026-12-12' }, 'day')
    ).toEqual(['2026-12-09', '2026-12-10', '2026-12-11']);
    expect(
      bucketStarts({ startDate: '2026-12-10', endDate: '2026-12-22' }, 'week')
    ).toEqual(['2026-12-07', '2026-12-14', '2026-12-21']);
    expect(
      bucketStarts({ startDate: '2026-10-15', endDate: '2027-01-01' }, 'month')
    ).toEqual(['2026-10-01', '2026-11-01', '2026-12-01']);
  });

  it('labels buckets', () => {
    expect(bucketLabel('2026-12-03', 'day')).toBe('3 Dec');
    expect(bucketLabel('2026-12-01', 'month')).toBe('Dec 26');
  });

  it('formats the range with an inclusive end', () => {
    expect(
      formatPeriodRange({ startDate: '2026-11-01', endDate: '2026-12-01' })
    ).toBe('1 Nov 2026 – 30 Nov 2026');
  });
});
