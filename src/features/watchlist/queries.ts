import 'server-only';

import { cache } from 'react';
import { prisma } from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/guards';
import { convertToPlainObject } from '@/lib/utils';
import { WatchlistEntry } from '@/features/watchlist/types';

// The signed-in user's saved products, last saved first, for the heart
// buttons, the header count and the header drawer. Empty for guests. Cached
// per request.
export const getMyWatchlistEntries = cache(
  async (): Promise<WatchlistEntry[]> => {
    const userId = (await getSession())?.user?.id;
    if (!userId) return [];

    const rows = await prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: true,
            price: true,
            stock: true,
          },
        },
      },
    });

    return convertToPlainObject(
      rows.map(({ product: { images, ...product } }) => ({
        ...product,
        image: images[0],
      }))
    );
  }
);

// The user's saved products, last saved first, for /watchlist
export async function getMyWatchlist(userId: string) {
  const rows = await prisma.watchlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { product: true },
  });

  return convertToPlainObject(rows.map((row) => row.product));
}
