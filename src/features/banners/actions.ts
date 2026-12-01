'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import { uploadPublicImage } from '@/lib/storage';
import {
  insertHeroSlideSchema,
  updateHeroSlideSchema,
} from '@/features/banners/schemas';
import { deleteUnusedBannerImages } from '@/features/banners/service';

// Upload a hero slide image to Neon Object Storage (banners/ prefix)
export async function uploadBannerImage(formData: FormData) {
  await requireAdmin();

  try {
    const url = await uploadPublicImage(formData.get('file'), 'banners/');
    return { success: true, message: 'Image uploaded', url };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

function revalidateBannerPages() {
  revalidatePath('/admin/banners');
  revalidatePath('/');
}

export async function createHeroSlide(
  data: z.input<typeof insertHeroSlideSchema>
) {
  await requireAdmin();

  try {
    const slide = insertHeroSlideSchema.parse(data);
    await prisma.heroSlide.create({ data: slide });

    revalidateBannerPages();
    return { success: true, message: 'Slide created' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateHeroSlide(
  data: z.input<typeof updateHeroSlideSchema>
) {
  await requireAdmin();

  try {
    const { id, ...slide } = updateHeroSlideSchema.parse(data);

    const existing = await prisma.heroSlide.findFirst({ where: { id } });
    if (!existing) throw new Error('Slide not found');

    await prisma.heroSlide.update({ where: { id }, data: slide });
    await deleteUnusedBannerImages([existing.image, existing.mobileImage]);

    revalidateBannerPages();
    return { success: true, message: 'Slide updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Show or hide a slide on the home page without opening the form
export async function setHeroSlideActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    await prisma.heroSlide.update({ where: { id }, data: { isActive } });

    revalidateBannerPages();
    return {
      success: true,
      message: isActive ? 'Slide is now live' : 'Slide hidden',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function deleteHeroSlide(id: string) {
  await requireAdmin();

  try {
    const existing = await prisma.heroSlide.findFirst({ where: { id } });
    if (!existing) throw new Error('Slide not found');

    await prisma.heroSlide.delete({ where: { id } });
    await deleteUnusedBannerImages([existing.image, existing.mobileImage]);

    revalidateBannerPages();
    return { success: true, message: 'Slide deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
