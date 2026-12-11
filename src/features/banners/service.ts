import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { files, keyFromFileUrl } from '@/lib/storage';

// Deletes stored banner files that no hero slide, gallery photo, featured
// banner or side card uses any more. Cleanup never fails the caller: a leftover file only
// costs storage.
export async function deleteUnusedBannerImages(urls: (string | null)[]) {
  const candidates = [
    ...new Set(urls.filter((url): url is string => Boolean(url))),
  ].filter((url) => keyFromFileUrl(url)?.startsWith('banners/'));
  if (candidates.length === 0) return;

  try {
    const [slides, photos, featured, side] = await Promise.all([
      prisma.heroSlide.findMany({
        where: {
          OR: [
            { image: { in: candidates } },
            { mobileImage: { in: candidates } },
          ],
        },
        select: { image: true, mobileImage: true },
      }),
      prisma.galleryPhoto.findMany({
        where: { image: { in: candidates } },
        select: { image: true },
      }),
      prisma.featuredBanner.findMany({
        where: { image: { in: candidates } },
        select: { image: true },
      }),
      prisma.sideBanner.findMany({
        where: { image: { in: candidates } },
        select: { image: true },
      }),
    ]);

    const inUse = new Set([
      ...slides.flatMap((s) => [s.image, s.mobileImage]),
      ...photos.map((p) => p.image),
      ...featured.map((b) => b.image),
      ...side.map((b) => b.image),
    ]);
    const keys = candidates
      .filter((url) => !inUse.has(url))
      .map((url) => keyFromFileUrl(url)!);

    if (keys.length > 0) await files.delete(keys);
  } catch (error) {
    console.error('Failed to delete unused banner images', error);
  }
}
