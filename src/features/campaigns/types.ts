import { z } from 'zod';
import { insertCampaignSchema } from '@/features/campaigns/schemas';
import type {
  AdFormat,
  CampaignObjective,
  CampaignPlatform,
  CampaignStatus,
} from '@/features/campaigns/constants';

export type CampaignInput = z.input<typeof insertCampaignSchema>;

// A campaign to pick on an order or an expense
export type CampaignOption = {
  id: string;
  name: string;
  status: CampaignStatus;
};

export type CampaignWithResults = {
  id: string;
  name: string;
  objective: CampaignObjective | null;
  platform: CampaignPlatform | null;
  adFormat: AdFormat | null;
  status: CampaignStatus;
  productName: string | null;
  startDate: string | null;
  endDate: string | null;
  reach: number;
  impressions: number;
  linkClicks: number;
  conversations: number;
  spend: string;
  orders: number;
  revenue: string;
};
