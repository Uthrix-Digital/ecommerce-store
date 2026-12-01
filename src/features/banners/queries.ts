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
