import { describe, expect, it } from '@jest/globals';
import {
  averageOrderValue,
  fillSeries,
  formatChange,
  formatPercent,
  percentChange,
  profit,
  ratio,
  toNumber,
  withShare,
} from '@/features/dashboard/metrics';

describe('metrics', () => {
  it('reads decimal strings', () => {
    expect(toNumber('1250.50')).toBe(1250.5);
    expect(toNumber(null)).toBe(0);
    expect(toNumber('abc')).toBe(0);
  });

  it('returns null for an average of nothing', () => {
    expect(ratio(5, 0)).toBeNull();
    expect(averageOrderValue(0, 0)).toBeNull();
    expect(averageOrderValue(10000, 3)).toBe(3333.33);
  });

  it('computes change against the previous period', () => {
    expect(percentChange(150, 100)).toBe(0.5);
    expect(percentChange(50, 100)).toBe(-0.5);
    expect(percentChange(10, 0)).toBeNull();
    expect(formatChange(0.256)).toBe('+26%');
    expect(formatChange(-0.1)).toBe('-10%');
    expect(formatChange(null)).toBeNull();
  });

  it('adds each row’s share of the total', () => {
    const rows = withShare([{ v: 3 }, { v: 1 }], (r) => r.v);
    expect(rows.map((r) => r.share)).toEqual([0.75, 0.25]);
    expect(withShare([{ v: 0 }], (r) => r.v)[0].share).toBe(0);
  });

  it('fills gaps in a series with zeros', () => {
    expect(
      fillSeries(['a', 'b', 'c'], [{ bucket: 'b', n: 2 }], { n: 0 })
    ).toEqual([
      { bucket: 'a', n: 0 },
      { bucket: 'b', n: 2 },
      { bucket: 'c', n: 0 },
    ]);
  });

  it('formats percentages', () => {
    expect(formatPercent(0.1234, 1)).toBe('12.3%');
    expect(formatPercent(null)).toBe('—');
  });
});

describe('profit', () => {
  it('takes expenses from revenue', () => {
    expect(profit(10000, 2500)).toEqual({ net: 7500, margin: 0.75 });
    expect(profit(1000, 1500).net).toBe(-500);
    expect(profit(0, 100).margin).toBeNull();
  });
});
