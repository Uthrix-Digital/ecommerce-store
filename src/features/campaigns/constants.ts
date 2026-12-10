import type {
  AdFormat,
  CampaignObjective,
  CampaignPlatform,
  CampaignStatus,
} from '@prisma/client';

export type { AdFormat, CampaignObjective, CampaignPlatform, CampaignStatus };

export const CAMPAIGN_OBJECTIVES = [
  'MESSAGES',
  'SALES',
  'TRAFFIC',
  'ENGAGEMENT',
  'AWARENESS',
] as const satisfies readonly CampaignObjective[];

export const CAMPAIGN_OBJECTIVE_LABELS: Record<CampaignObjective, string> = {
  MESSAGES: 'Messages',
  SALES: 'Sales',
  TRAFFIC: 'Traffic',
  ENGAGEMENT: 'Engagement',
  AWARENESS: 'Awareness',
};

export const CAMPAIGN_PLATFORMS = [
  'ALL_META',
  'FACEBOOK',
  'INSTAGRAM',
  'MESSENGER',
  'WHATSAPP',
] as const satisfies readonly CampaignPlatform[];

export const CAMPAIGN_PLATFORM_LABELS: Record<CampaignPlatform, string> = {
  ALL_META: 'All Meta',
  FACEBOOK: 'Facebook',
  INSTAGRAM: 'Instagram',
  MESSENGER: 'Messenger',
  WHATSAPP: 'WhatsApp',
};

export const AD_FORMATS = [
  'IMAGE',
  'VIDEO',
  'CAROUSEL',
  'REEL',
  'STORY',
] as const satisfies readonly AdFormat[];

export const AD_FORMAT_LABELS: Record<AdFormat, string> = {
  IMAGE: 'Image',
  VIDEO: 'Video',
  CAROUSEL: 'Carousel',
  REEL: 'Reel',
  STORY: 'Story',
};

export const CAMPAIGN_STATUSES = [
  'ACTIVE',
  'PAUSED',
  'ENDED',
] as const satisfies readonly CampaignStatus[];

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  ENDED: 'Ended',
};
