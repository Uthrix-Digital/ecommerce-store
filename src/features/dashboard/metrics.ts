// Pure KPI arithmetic for the admin dashboard. Money comes from the database
// as decimal strings; these helpers work in numbers and round to cents.
import { round2 } from '@/lib/utils/format';

export const toNumber = (value: string | number | null | undefined) => {
  const n = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

// a / b, or null when b is 0 (an average of nothing is not zero)
export function ratio(a: number, b: number) {
  return b === 0 ? null : a / b;
}

// Average order value, rounded to cents
export function averageOrderValue(revenue: number, orders: number) {
  const value = ratio(revenue, orders);
  return value === null ? null : round2(value);
}

// Change from previous to current as a fraction (0.25 = +25%). Null when
// there is nothing to compare against.
export function percentChange(current: number, previous: number) {
  if (previous === 0) return null;
  return (current - previous) / Math.abs(previous);
}

// Each row's share of the total, as a fraction
export function withShare<T>(rows: T[], value: (row: T) => number) {
  const total = rows.reduce((sum, row) => sum + value(row), 0);
  return rows.map((row) => ({
    ...row,
    share: total === 0 ? 0 : value(row) / total,
  }));
}

// Lays sparse database rows onto a full list of bucket keys, filling gaps
export function fillSeries<T extends { bucket: string }, Z>(
  keys: string[],
  rows: T[],
  zero: Z
): (T | (Z & { bucket: string }))[] {
  const byKey = new Map(rows.map((row) => [row.bucket, row]));
  return keys.map((bucket) => byKey.get(bucket) ?? { ...zero, bucket });
}

export function formatPercent(value: number | null, digits = 0) {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatChange(value: number | null) {
  if (value === null || !Number.isFinite(value)) return null;
  const pct = Math.round(value * 100);
  return `${pct > 0 ? '+' : ''}${pct}%`;
}

// Net profit (revenue less expenses) and margin, as the spreadsheet had them
export function profit(revenue: number, expenses: number) {
  const net = round2(revenue - expenses);
  return { net, margin: ratio(net, revenue) };
}
