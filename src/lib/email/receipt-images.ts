import 'server-only';

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { files, keyFromFileUrl } from '@/lib/storage';
import type { OrderItem } from '@/features/orders/types';

// Product images are embedded in the receipt as inline (cid:) attachments
// rather than linked. A link only works when the site URL is public (never in
// dev, where it is localhost), and stored images can be WebP/AVIF, which many
// mail clients don't show. Each image is shrunk to a small JPEG so the email
// stays light.
const SIZE = 160; // 2× the 80px the template shows

export type InlineImage = {
  filename: string;
  content: Buffer;
  contentType: string;
  inlineContentId: string;
};

async function readImage(src: string): Promise<Buffer> {
  const key = keyFromFileUrl(src);
  if (key) {
    const file = await files.download(key);
    return Buffer.from(await file.arrayBuffer());
  }
  if (src.startsWith('/')) {
    // A file shipped in public/ (placeholders, seeded images)
    return readFile(path.join(process.cwd(), 'public', src));
  }
  const response = await fetch(src);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

// One attachment per distinct image. Returns the attachments plus a map from
// the item's image URL to the `cid:` src the template should use. An image
// that can't be read is left out of the map, and the template shows a
// placeholder for it instead of a broken image.
export async function receiptImages(items: OrderItem[]) {
  const urls = [...new Set(items.map((item) => item.image).filter(Boolean))];

  const results = await Promise.all(
    urls.map(async (url, index) => {
      try {
        const content = await sharp(await readImage(url))
          .rotate()
          .resize(SIZE, SIZE, { fit: 'cover' })
          .flatten({ background: '#ffffff' })
          .jpeg({ quality: 82 })
          .toBuffer();
        const id = `item-${index + 1}`;
        return {
          url,
          attachment: {
            filename: `${id}.jpg`,
            content,
            contentType: 'image/jpeg',
            inlineContentId: id,
          } satisfies InlineImage,
        };
      } catch (error) {
        console.warn(`[receipt] could not embed image ${url}`, error);
        return null;
      }
    })
  );

  const attachments: InlineImage[] = [];
  const imageSrc: Record<string, string> = {};
  for (const result of results) {
    if (!result) continue;
    attachments.push(result.attachment);
    imageSrc[result.url] = `cid:${result.attachment.inlineContentId}`;
  }
  return { attachments, imageSrc };
}
