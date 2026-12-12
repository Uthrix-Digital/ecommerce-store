import 'server-only';

import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';

const slideOrder = [
  { position: 'asc' as const },
  { createdAt: 'asc' as const },
];

// Slides shown in the home page hero carousel
export async function getActiveHeroSlides() {
  const data = await prisma.heroSlide.findMany({
    where: { isActive: true },
    orderBy: slideOrder,
    select: {
      id: true,
      title: true,
      image: true,
      mobileImage: true,
      link: true,
    },
  });

  return convertToPlainObject(data);
}

// Every slide, for /admin/banners
export async function getAllHeroSlides() {
  const data = await prisma.heroSlide.findMany({ orderBy: slideOrder });
  return convertToPlainObject(data);
}

export async function getHeroSlideById(id: string) {
  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.heroSlide.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}

// Photos in the home page "Recent photoshoots" gallery
export async function getActiveGalleryPhotos() {
  const data = await prisma.galleryPhoto.findMany({
    where: { isActive: true },
    orderBy: slideOrder,
    select: { id: true, image: true, alt: true, link: true },
  });

  return convertToPlainObject(data);
}

// Every photo, for /admin/banners/photoshoots
export async function getAllGalleryPhotos() {
  const data = await prisma.galleryPhoto.findMany({ orderBy: slideOrder });
  return convertToPlainObject(data);
}

export async function getGalleryPhotoById(id: string) {
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.galleryPhoto.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}

// Promo banners on the home page, under "Top picks"
export async function getActiveFeaturedBanners() {
  const data = await prisma.featuredBanner.findMany({
    where: { isActive: true },
    orderBy: slideOrder,
    select: {
      id: true,
      title: true,
      description: true,
      image: true,
      layout: true,
      buttonLabel: true,
      link: true,
    },
  });

  return convertToPlainObject(data);
}

// Every featured banner, for /admin/banners/featured
export async function getAllFeaturedBanners() {
  const data = await prisma.featuredBanner.findMany({ orderBy: slideOrder });
  return convertToPlainObject(data);
}

export async function getFeaturedBannerById(id: string) {
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.featuredBanner.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}

// The side cards beside the home hero: the first live card on each side
export async function getActiveSideBanners() {
  const data = await prisma.sideBanner.findMany({
    where: { isActive: true },
    orderBy: slideOrder,
    select: { id: true, side: true, image: true, alt: true, link: true },
  });

  const first = (side: 'LEFT' | 'RIGHT') => {
    const banner = data.find((b) => b.side === side);
    return banner
      ? convertToPlainObject({
          id: banner.id,
          image: banner.image,
          alt: banner.alt,
          link: banner.link,
        })
      : null;
  };

  return { left: first('LEFT'), right: first('RIGHT') };
}

// Every side card, for /admin/banners/side
export async function getAllSideBanners() {
  const data = await prisma.sideBanner.findMany({
    orderBy: [{ side: 'asc' }, ...slideOrder],
  });
  return convertToPlainObject(data);
}

export async function getSideBannerById(id: string) {
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.sideBanner.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}
