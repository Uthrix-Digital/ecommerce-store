import type { CampaignInput } from '@/features/campaigns/types';

export const campaignDefaultValues: CampaignInput = {
  name: '',
  objective: 'MESSAGES',
  platform: 'ALL_META',
  adFormat: '',
  status: 'ACTIVE',
  productId: '',
  startDate: '',
  endDate: '',
  audience: '',
  reach: 0,
  impressions: 0,
  linkClicks: 0,
  conversations: 0,
};
