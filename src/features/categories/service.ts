import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { files, keyFromFileUrl } from '@/lib/storage';

// Deletes stored category icons that no category uses any more. Cleanup
// never fails the caller: a leftover file only costs storage.
export async function deleteUnusedCategoryIcons(urls: (string | null)[]) {
  const candidates = [
    ...new Set(urls.filter((url): url is string => Boolean(url))),
  ].filter((url) => keyFromFileUrl(url)?.startsWith('categories/'));
  if (candidates.length === 0) return;

  try {
    const inUse = new Set(
      (
        await prisma.category.findMany({
          where: { icon: { in: candidates } },
          select: { icon: true },
        })
      ).map((c) => c.icon)
    );
    const keys = candidates
      .filter((url) => !inUse.has(url))
      .map((url) => keyFromFileUrl(url)!);

    if (keys.length > 0) await files.delete(keys);
  } catch (error) {
    console.error('Failed to delete unused category icons', error);
  }
}
