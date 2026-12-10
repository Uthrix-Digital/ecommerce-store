import 'server-only';

import { cache } from 'react';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import { StoreCategory } from '@/features/categories/types';

const categoryOrder = [{ position: 'asc' as const }, { name: 'asc' as const }];

// Categories the store lists (home "Shop by category", the categories drawer,
// the /search sidebar): active ones with at least one product, in position
// order. Cached per request: the header and the page both ask for it.
export const getStoreCategories = cache(async (): Promise<StoreCategory[]> => {
  const data = await prisma.category.findMany({
    where: { isActive: true, products: { some: {} } },
    orderBy: categoryOrder,
    select: {
      id: true,
      name: true,
      slug: true,
      icon: true,
      _count: { select: { products: true } },
      products: {
        select: { images: true },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  return data.map(({ _count, products, ...category }) => ({
    ...category,
    fallbackImage: products[0]?.images[0] ?? null,
    productCount: _count.products,
  }));
});

// The category behind a /search?category= value: its slug, or (for links
// from before categories had slugs) its exact name, ignoring case.
export async function findCategoryByParam(param: string) {
  const bySlug = await prisma.category.findUnique({ where: { slug: param } });
  if (bySlug) return bySlug;

  return prisma.category.findFirst({
    where: { name: { equals: param.trim(), mode: 'insensitive' } },
  });
}

// Every category with its product count, for /admin/categories
export async function getAllCategoriesForAdmin() {
  const data = await prisma.category.findMany({
    orderBy: categoryOrder,
    include: { _count: { select: { products: true } } },
  });

  return convertToPlainObject(data);
}

// Choices for the product form's category picker (hidden ones included, so
// a product can be filed before its category goes live)
export async function getCategoryOptions() {
  return prisma.category.findMany({
    orderBy: categoryOrder,
    select: { id: true, name: true, isActive: true },
  });
}

export async function getCategoryById(id: string) {
  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.category.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}
