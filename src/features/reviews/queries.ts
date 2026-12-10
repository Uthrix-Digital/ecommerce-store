import 'server-only';

import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { PAGE_SIZE } from '@/config/pagination';
import { convertToPlainObject } from '@/lib/utils';
import { featuredReviewContent, safeAvatar } from '@/features/reviews/display';
import {
  AdminReviewFilter,
  HOME_REVIEWS_LIMIT,
} from '@/features/reviews/constants';
import { FeaturedReview } from '@/features/reviews/types';

const featuredOrder: Prisma.ReviewOrderByWithRelationInput[] = [
  { featuredPosition: 'asc' },
  { createdAt: 'desc' },
];

// Reviews an admin picked for the home page carousel, in their chosen order.
// Only what the card shows leaves the server (no email, no user id).
export async function getFeaturedReviews(): Promise<FeaturedReview[]> {
  const reviews = await prisma.review.findMany({
    where: { isFeatured: true },
    orderBy: featuredOrder,
    take: HOME_REVIEWS_LIMIT,
    select: {
      id: true,
      rating: true,
      description: true,
      featuredQuote: true,
      displayName: true,
      user: { select: { name: true, image: true } },
    },
  });

  return reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    avatar: safeAvatar(review.user?.image),
    ...featuredReviewContent(review),
  }));
}

// Every review for /admin/reviews, newest first (or in carousel order when
// showing only the featured ones). Searches title, text, customer and product.
export async function getAllReviewsForAdmin({
  page,
  query,
  show,
  limit = PAGE_SIZE,
}: {
  page: number;
  query?: string;
  show: AdminReviewFilter;
  limit?: number;
}) {
  const text = query?.trim();
  const where: Prisma.ReviewWhereInput = {
    ...(show === 'featured' ? { isFeatured: true } : {}),
    ...(text
      ? {
          OR: [
            { title: { contains: text, mode: 'insensitive' } },
            { description: { contains: text, mode: 'insensitive' } },
            { user: { name: { contains: text, mode: 'insensitive' } } },
            { product: { name: { contains: text, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const [data, count, featuredCount] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: show === 'featured' ? featuredOrder : { createdAt: 'desc' },
      take: limit,
      skip: (Math.max(page, 1) - 1) * limit,
      include: {
        user: { select: { name: true } },
        product: { select: { name: true, slug: true } },
      },
    }),
    prisma.review.count({ where }),
    prisma.review.count({ where: { isFeatured: true } }),
  ]);

  return {
    data: convertToPlainObject(data),
    totalPages: Math.ceil(count / limit),
    featuredCount,
  };
}

export async function getReviewForAdmin(id: string) {
  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.review.findFirst({
    where: { id },
    include: {
      user: { select: { name: true, email: true, image: true } },
      product: { select: { name: true, slug: true } },
    },
  });

  return data ? convertToPlainObject(data) : null;
}
