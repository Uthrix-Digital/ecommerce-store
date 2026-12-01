import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { files, keyFromFileUrl } from '@/lib/storage';

// Deletes the stored files behind image URLs that no product or order uses
// any more. Orders keep their own copy of the image URL (OrderItem.image), so
// an image removed from a product stays while an order still shows it.
// Cleanup never fails the caller: a leftover file only costs storage.
export async function deleteUnusedProductImages(urls: string[]) {
  const candidates = [...new Set(urls)].filter((url) => keyFromFileUrl(url));
  if (candidates.length === 0) return;

  try {
    const [products, orderItems] = await Promise.all([
      prisma.product.findMany({
        where: {
          OR: [
            { images: { hasSome: candidates } },
            { banner: { in: candidates } },
          ],
        },
        select: { images: true, banner: true },
      }),
      prisma.orderItem.findMany({
        where: { image: { in: candidates } },
        select: { image: true },
      }),
    ]);

    const inUse = new Set<string>([
      ...products.flatMap((p) => [...p.images, p.banner ?? '']),
      ...orderItems.map((item) => item.image),
    ]);

    const keys = candidates
      .filter((url) => !inUse.has(url))
      .map((url) => keyFromFileUrl(url)!);

    if (keys.length > 0) await files.delete(keys);
  } catch (error) {
    console.error('Failed to delete unused product images', error);
  }
}

// Every image URL a product holds (gallery images and banner).
export function productImageUrls(product: {
  images: string[];
  banner: string | null;
}) {
  return product.banner ? [...product.images, product.banner] : product.images;
}
