import { beforeEach, describe, expect, it, jest } from '@jest/globals';

// Prisma and the Files SDK (ESM, needs storage credentials) are mocked;
// lib/storage itself is real, so the URL → key rules are exercised.
jest.mock('server-only', () => ({}));

const mockDelete = jest.fn<(keys: string[]) => Promise<unknown>>();
// virtual: files-sdk is ESM-only behind an exports map Jest can't resolve
jest.mock(
  'files-sdk',
  () => ({
    Files: class {
      delete = (keys: string[]) => mockDelete(keys);
    },
  }),
  { virtual: true }
);
jest.mock('files-sdk/neon', () => ({ neon: () => ({}) }), { virtual: true });

const mockProducts =
  jest.fn<
    () => Promise<
      { images: string[]; banner: string | null; sizeChart?: string | null }[]
    >
  >();
const mockColorImages = jest.fn<() => Promise<{ url: string }[]>>();
const mockOrderItems = jest.fn<() => Promise<{ image: string }[]>>();
jest.mock('@/lib/db/prisma', () => ({
  prisma: {
    product: { findMany: () => mockProducts() },
    orderItem: { findMany: () => mockOrderItems() },
    $queryRaw: () => mockColorImages(),
  },
}));

import {
  deleteUnusedProductImages,
  productImageUrls,
} from '@/features/products/service';

const a = '/api/files/products/a.png';
const b = '/api/files/products/b.png';
const c = '/api/files/products/c.png';

describe('deleteUnusedProductImages', () => {
  beforeEach(() => {
    mockProducts.mockResolvedValue([]);
    mockColorImages.mockResolvedValue([]);
    mockOrderItems.mockResolvedValue([]);
    mockDelete.mockResolvedValue(undefined);
  });

  it('deletes stored files nothing references', async () => {
    await deleteUnusedProductImages([a, b]);
    expect(mockDelete).toHaveBeenCalledWith([
      'products/a.png',
      'products/b.png',
    ]);
  });

  it('keeps files another product or an order still uses', async () => {
    mockProducts.mockResolvedValue([{ images: [a], banner: null }]);
    mockOrderItems.mockResolvedValue([{ image: b }]);
    await deleteUnusedProductImages([a, b, c]);
    expect(mockDelete).toHaveBeenCalledWith(['products/c.png']);
  });

  it('keeps colour photos and size charts still in use', async () => {
    mockProducts.mockResolvedValue([
      { images: [], banner: null, sizeChart: a },
    ]);
    mockColorImages.mockResolvedValue([{ url: b }]);
    await deleteUnusedProductImages([a, b, c]);
    expect(mockDelete).toHaveBeenCalledWith(['products/c.png']);
  });

  it('ignores local paths, legacy URLs and keys outside products/', async () => {
    await deleteUnusedProductImages([
      '/images/products/placeholder.png',
      'https://utfs.io/f/abc',
      '/api/files/private/doc.pdf',
      '/api/files/products/../private/doc.pdf',
    ]);
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it('never throws when storage fails', async () => {
    mockDelete.mockRejectedValue(new Error('storage down'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(deleteUnusedProductImages([a])).resolves.toBeUndefined();
  });
});

describe('productImageUrls', () => {
  it('includes the banner when set', () => {
    expect(productImageUrls({ images: [a], banner: b })).toEqual([a, b]);
    expect(productImageUrls({ images: [a], banner: null })).toEqual([a]);
  });
  it('includes colour photos and the size chart', () => {
    expect(
      productImageUrls({
        images: [a],
        banner: null,
        colors: [{ name: 'Pink', hex: '#ff00aa', images: [b] }],
        sizeChart: c,
      })
    ).toEqual([a, b, c]);
  });
});
