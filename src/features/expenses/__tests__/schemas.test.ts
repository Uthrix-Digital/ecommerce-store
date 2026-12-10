import { describe, expect, it } from '@jest/globals';
import { insertExpenseSchema } from '@/features/expenses/schemas';
import { fromDbDate, toDbDate } from '@/features/expenses/dates';

const valid = {
  spentOn: '2026-02-21',
  category: 'META_ADS',
  description: 'Feb conversion campaign',
  amount: '621',
};

describe('insertExpenseSchema', () => {
  it('accepts an expense', () => {
    expect(insertExpenseSchema.parse(valid)).toEqual({
      ...valid,
      campaignId: null,
    });
  });

  it('links only Meta ads spend to a campaign', () => {
    const campaignId = '00000000-0000-4000-8000-000000000001';
    expect(
      insertExpenseSchema.safeParse({ ...valid, campaignId }).success
    ).toBe(true);
    expect(
      insertExpenseSchema.safeParse({
        ...valid,
        category: 'PACKAGING',
        campaignId,
      }).success
    ).toBe(false);
  });

  it.each([
    ['a missing date', { spentOn: '' }],
    ['an impossible date', { spentOn: '2026-02-30' }],
    ['an unknown category', { category: 'COFFEE' }],
    ['a zero amount', { amount: '0' }],
    ['three decimals', { amount: '1.005' }],
    ['no description', { description: ' ' }],
  ])('refuses %s', (_, change) => {
    expect(insertExpenseSchema.safeParse({ ...valid, ...change }).success).toBe(
      false
    );
  });
});

describe('expense dates', () => {
  it('round-trips a calendar date through the DATE column', () => {
    expect(toDbDate('2026-12-31').toISOString()).toBe(
      '2026-12-31T00:00:00.000Z'
    );
    expect(fromDbDate(toDbDate('2026-12-31'))).toBe('2026-12-31');
  });
});
