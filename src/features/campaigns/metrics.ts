import { round2 } from '@/lib/utils/format';
import { ratio } from '@/features/dashboard/metrics';

// What a campaign cost and earned, as the spreadsheet's Campaigns tab
// worked it out. Spend comes from linked Meta ads expenses, orders and
// revenue from linked paid orders, the rest from Ads Manager.
export type CampaignNumbers = {
  spend: number;
  orders: number;
  revenue: number;
  impressions: number;
  linkClicks: number;
  conversations: number;
};

export type CampaignVerdict = 'NO_SPEND' | 'SCALE' | 'PROFITABLE' | 'LOSING';

export const CAMPAIGN_VERDICT_LABELS: Record<CampaignVerdict, string> = {
  NO_SPEND: 'No spend logged',
  SCALE: 'Scale it',
  PROFITABLE: 'Keep testing',
  LOSING: 'Losing money',
};

const money = (value: number | null) => (value === null ? null : round2(value));

export function campaignPerformance(n: CampaignNumbers, targetRoas: number) {
  const roas = ratio(n.revenue, n.spend);
  const verdict: CampaignVerdict =
    n.spend <= 0
      ? 'NO_SPEND'
      : roas !== null && roas >= targetRoas
        ? 'SCALE'
        : roas !== null && roas >= 1
          ? 'PROFITABLE'
          : 'LOSING';

  return {
    // Click-through rate: clicks per impression
    ctr: ratio(n.linkClicks, n.impressions),
    costPerClick: money(ratio(n.spend, n.linkClicks)),
    costPerConversation: money(ratio(n.spend, n.conversations)),
    // Conversations that turned into an order
    conversionRate: ratio(n.orders, n.conversations),
    costPerOrder: money(ratio(n.spend, n.orders)),
    roas,
    // Revenue less ad spend (before other costs)
    net: round2(n.revenue - n.spend),
    verdict,
  };
}

export function formatRoas(roas: number | null) {
  return roas === null ? '—' : `${roas.toFixed(1)}×`;
}
