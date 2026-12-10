'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import {
  insertCampaignSchema,
  updateCampaignSchema,
} from '@/features/campaigns/schemas';
import { toDbDate } from '@/features/expenses/dates';
import type { CampaignInput } from '@/features/campaigns/types';

function revalidateCampaignPages() {
  revalidatePath('/admin/campaigns');
  revalidatePath('/admin/overview');
}

const toData = (c: z.output<typeof insertCampaignSchema>) => ({
  ...c,
  startDate: c.startDate ? toDbDate(c.startDate) : null,
  endDate: c.endDate ? toDbDate(c.endDate) : null,
});

export async function createCampaign(data: CampaignInput) {
  await requireAdmin();

  try {
    const campaign = insertCampaignSchema.parse(data);
    await prisma.campaign.create({ data: toData(campaign) });

    revalidateCampaignPages();
    return { success: true, message: 'Campaign added' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateCampaign(data: CampaignInput & { id: string }) {
  await requireAdmin();

  try {
    const { id, ...campaign } = updateCampaignSchema.parse(data);
    const { count } = await prisma.campaign.updateMany({
      where: { id },
      data: toData(campaign),
    });
    if (count === 0) throw new Error('Campaign not found');

    revalidateCampaignPages();
    return { success: true, message: 'Campaign updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Orders and expenses keep their data; their link to the campaign is cleared
export async function deleteCampaign(id: string) {
  await requireAdmin();

  try {
    const { count } = await prisma.campaign.deleteMany({
      where: { id: z.string().uuid('Invalid campaign').parse(id) },
    });
    if (count === 0) throw new Error('Campaign not found');

    revalidateCampaignPages();
    return { success: true, message: 'Campaign deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
