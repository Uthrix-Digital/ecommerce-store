import { describe, expect, it } from '@jest/globals';
import { campaignPerformance, formatRoas } from '@/features/campaigns/metrics';

const base = {
  spend: 2000,
  orders: 4,
  revenue: 10000,
  impressions: 20000,
  linkClicks: 400,
  conversations: 50,
};

describe('campaignPerformance', () => {
  it('works out the spreadsheet’s campaign figures', () => {
    expect(campaignPerformance(base, 3)).toEqual({
      ctr: 0.02,
      costPerClick: 5,
      costPerConversation: 40,
      conversionRate: 0.08,
      costPerOrder: 500,
      roas: 5,
      net: 8000,
      verdict: 'SCALE',
    });
  });

  it.each([
    [{ revenue: 4000 }, 'PROFITABLE'],
    [{ revenue: 1500 }, 'LOSING'],
    [{ spend: 0 }, 'NO_SPEND'],
  ])('gives %j the verdict %s', (change, verdict) => {
    expect(campaignPerformance({ ...base, ...change }, 3).verdict).toBe(
      verdict
    );
  });

  it('leaves ratios with nothing to divide by empty', () => {
    const p = campaignPerformance(
      { ...base, orders: 0, impressions: 0, conversations: 0 },
      3
    );
    expect([p.ctr, p.costPerOrder, p.conversionRate]).toEqual([
      null,
      null,
      null,
    ]);
  });

  it('formats ROAS', () => {
    expect(formatRoas(3.456)).toBe('3.5×');
    expect(formatRoas(null)).toBe('—');
  });
});
