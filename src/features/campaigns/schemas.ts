import { z } from 'zod';
import { isValidDate } from '@/features/dashboard/period';
import {
  AD_FORMATS,
  CAMPAIGN_OBJECTIVES,
  CAMPAIGN_PLATFORMS,
  CAMPAIGN_STATUSES,
} from '@/features/campaigns/constants';

// '' from an empty form field means "not set"
const blankToNull = <T extends string>(value: T | '' | null | undefined) =>
  value ? value : null;

const optionalDate = z
  .union([z.literal(''), z.null(), z.string()])
  .refine((v) => !v || isValidDate(v), 'Pick a valid date')
  .transform((v) => v || null);

const count = z.coerce
  .number()
  .int('Whole numbers only')
  .min(0, 'Can’t be negative')
  .max(2_000_000_000);

export const insertCampaignSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter the campaign name').max(200),
    objective: z
      .enum(CAMPAIGN_OBJECTIVES)
      .or(z.literal(''))
      .nullish()
      .transform(blankToNull),
    platform: z
      .enum(CAMPAIGN_PLATFORMS)
      .or(z.literal(''))
      .nullish()
      .transform(blankToNull),
    adFormat: z
      .enum(AD_FORMATS)
      .or(z.literal(''))
      .nullish()
      .transform(blankToNull),
    status: z.enum(CAMPAIGN_STATUSES),
    productId: z
      .string()
      .uuid()
      .or(z.literal(''))
      .nullish()
      .transform(blankToNull),
    startDate: optionalDate,
    endDate: optionalDate,
    audience: z
      .string()
      .trim()
      .max(500)
      .optional()
      .transform((v) => v || null),
    reach: count,
    impressions: count,
    linkClicks: count,
    conversations: count,
  })
  .refine((c) => !c.startDate || !c.endDate || c.startDate <= c.endDate, {
    path: ['endDate'],
    message: 'Ends before it starts',
  });

export const updateCampaignSchema = insertCampaignSchema.and(
  z.object({ id: z.string().uuid('Invalid campaign') })
);
