import 'server-only';

import type { StockMovementReason } from '@prisma/client';
import type { Tx } from '@/lib/db/prisma';

// Every change to Product.stock goes through these helpers, inside the
// caller's transaction, so the product and its ledger row (StockMovement)
// change together. The ledger is append-only: nothing updates or deletes
// movements.

type Movement = {
  reason: StockMovementReason;
  orderId?: string;
  userId?: string;
  note?: string;
};

// Adds delta (negative to take stock) and records the movement
export async function changeStock(
  tx: Tx,
  productId: string,
  delta: number,
  movement: Movement
) {
  const product = await tx.product.update({
    where: { id: productId },
    data: { stock: { increment: delta } },
    select: { id: true, name: true, stock: true },
  });

  await tx.stockMovement.create({
    data: {
      productId: product.id,
      productName: product.name,
      delta,
      stockAfter: product.stock,
      ...movement,
    },
  });

  return product.stock;
}

// Records that a product's stock now equals `stock` (a new product, or an
// admin correcting the count). No row when nothing changed.
export async function recordStockSet(
  tx: Tx,
  product: { id: string; name: string; stock: number },
  previousStock: number,
  movement: Movement
) {
  const delta = product.stock - previousStock;
  if (delta === 0) return;

  await tx.stockMovement.create({
    data: {
      productId: product.id,
      productName: product.name,
      delta,
      stockAfter: product.stock,
      ...movement,
    },
  });
}
