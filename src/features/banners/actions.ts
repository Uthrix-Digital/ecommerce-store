'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import { uploadPublicImage } from '@/lib/storage';
import {
  insertFeaturedBannerSchema,
  insertGalleryPhotoSchema,
  insertHeroSlideSchema,
  updateFeaturedBannerSchema,
  updateGalleryPhotoSchema,
  updateHeroSlideSchema,
} from '@/features/banners/schemas';
import { deleteUnusedBannerImages } from '@/features/banners/service';
import { BANNERS_CACHE_TAG } from '@/features/banners/constants';

// Upload a hero slide, gallery photo or featured banner image to Neon Object
// Storage (banners/ prefix)
export async function uploadBannerImage(formData: FormData) {
  await requireAdmin();

  try {
    const url = await uploadPublicImage(formData.get('file'), 'banners/');
    return { success: true, message: 'Image uploaded', url };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Every page under /admin/banners (main, photoshoots, featured) and the home
// page, which shows all three
function revalidateBannerPages() {
  updateTag(BANNERS_CACHE_TAG);
  revalidatePath('/admin/banners', 'layout');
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

// ---- "Recent photoshoots" gallery ----

export async function createGalleryPhoto(
  data: z.input<typeof insertGalleryPhotoSchema>
) {
  await requireAdmin();

  try {
    const photo = insertGalleryPhotoSchema.parse(data);
    await prisma.galleryPhoto.create({ data: photo });

    revalidateBannerPages();
    return { success: true, message: 'Photo added' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateGalleryPhoto(
  data: z.input<typeof updateGalleryPhotoSchema>
) {
  await requireAdmin();

  try {
    const { id, ...photo } = updateGalleryPhotoSchema.parse(data);

    const existing = await prisma.galleryPhoto.findFirst({ where: { id } });
    if (!existing) throw new Error('Photo not found');

    await prisma.galleryPhoto.update({ where: { id }, data: photo });
    await deleteUnusedBannerImages([existing.image]);

    revalidateBannerPages();
    return { success: true, message: 'Photo updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function setGalleryPhotoActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    await prisma.galleryPhoto.update({ where: { id }, data: { isActive } });

    revalidateBannerPages();
    return {
      success: true,
      message: isActive ? 'Photo is now live' : 'Photo hidden',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function deleteGalleryPhoto(id: string) {
  await requireAdmin();

  try {
    const existing = await prisma.galleryPhoto.findFirst({ where: { id } });
    if (!existing) throw new Error('Photo not found');

    await prisma.galleryPhoto.delete({ where: { id } });
    await deleteUnusedBannerImages([existing.image]);

    revalidateBannerPages();
    return { success: true, message: 'Photo deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// ---- Featured banners ----

export async function createFeaturedBanner(
  data: z.input<typeof insertFeaturedBannerSchema>
) {
  await requireAdmin();

  try {
    const banner = insertFeaturedBannerSchema.parse(data);
    await prisma.featuredBanner.create({ data: banner });

    revalidateBannerPages();
    return { success: true, message: 'Banner created' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateFeaturedBanner(
  data: z.input<typeof updateFeaturedBannerSchema>
) {
  await requireAdmin();

  try {
    const { id, ...banner } = updateFeaturedBannerSchema.parse(data);

    const existing = await prisma.featuredBanner.findFirst({ where: { id } });
    if (!existing) throw new Error('Banner not found');

    await prisma.featuredBanner.update({ where: { id }, data: banner });
    await deleteUnusedBannerImages([existing.image]);

    revalidateBannerPages();
    return { success: true, message: 'Banner updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function setFeaturedBannerActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    await prisma.featuredBanner.update({ where: { id }, data: { isActive } });

    revalidateBannerPages();
    return {
      success: true,
      message: isActive ? 'Banner is now live' : 'Banner hidden',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function deleteFeaturedBanner(id: string) {
  await requireAdmin();

  try {
    const existing = await prisma.featuredBanner.findFirst({ where: { id } });
    if (!existing) throw new Error('Banner not found');

    await prisma.featuredBanner.delete({ where: { id } });
    await deleteUnusedBannerImages([existing.image]);

    revalidateBannerPages();
    return { success: true, message: 'Banner deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
