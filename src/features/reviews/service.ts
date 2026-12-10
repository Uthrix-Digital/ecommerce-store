import 'server-only';

import type { Tx } from '@/lib/db/prisma';

// Keep Product.rating and numReviews in step with its reviews. Call inside
// the transaction that created, changed or deleted a review.
export async function syncProductRating(
  tx: Tx,
  productId: string
) {
  const stats = await tx.review.aggregate({
    _avg: { rating: true },
    _count: true,
    where: { productId },
  });

  await tx.product.update({
    where: { id: productId },
    data: { rating: stats._avg.rating || 0, numReviews: stats._count },
  });
}
