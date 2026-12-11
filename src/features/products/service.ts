import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { files, keyFromFileUrl } from '@/lib/storage';
import { colorImageUrls } from '@/features/products/options';

// Deletes the stored files behind image URLs that no product or order uses
// any more. Orders keep their own copy of the image URL (OrderItem.image), so
// an image removed from a product stays while an order still shows it.
// Cleanup never fails the caller: a leftover file only costs storage.
export async function deleteUnusedProductImages(urls: string[]) {
  const candidates = [...new Set(urls)].filter((url) => keyFromFileUrl(url));
  if (candidates.length === 0) return;

  try {
    const [products, colorImages, orderItems] = await Promise.all([
      prisma.product.findMany({
        where: {
          OR: [
            { images: { hasSome: candidates } },
            { banner: { in: candidates } },
            { sizeChart: { in: candidates } },
          ],
        },
        select: { images: true, banner: true, sizeChart: true },
      }),
      // Photos inside a colour live in the colors JSON column
      prisma.$queryRaw<{ url: string }[]>`
        SELECT DISTINCT img AS url
        FROM "Product" p,
          jsonb_array_elements(
            CASE WHEN jsonb_typeof(p.colors) = 'array' THEN p.colors
            ELSE '[]'::jsonb END
          ) c,
          jsonb_array_elements_text(
            CASE WHEN jsonb_typeof(c->'images') = 'array' THEN c->'images'
            ELSE '[]'::jsonb END
          ) img
        WHERE img = ANY(${candidates})`,
      prisma.orderItem.findMany({
        where: { image: { in: candidates } },
        select: { image: true },
      }),
    ]);

    const inUse = new Set<string>([
      ...products.flatMap((p) => [
        ...p.images,
        p.banner ?? '',
        p.sizeChart ?? '',
      ]),
      ...colorImages.map((row) => row.url),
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

// Every image URL a product holds: gallery, banner, colour photos and size
// chart (kept while their switch is off, so they count too).
export function productImageUrls(product: {
  images: string[];
  banner: string | null;
  colors?: unknown;
  sizeChart?: string | null;
}) {
  return [
    ...product.images,
    ...(product.banner ? [product.banner] : []),
    ...colorImageUrls(product.colors),
    ...(product.sizeChart ? [product.sizeChart] : []),
  ];
}
