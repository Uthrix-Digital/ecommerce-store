import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { Prisma } from '@prisma/client';
import { ShippingAddress } from '@/features/checkout/types';
import { sendPurchaseReceipt } from '@/lib/email';
import { changeStock } from '@/features/products/stock';
import {
  canTransition,
  ORDER_STATUS_LABELS,
  OrderStatus,
} from '@/features/orders/status';

// The columns each status sets: the status and when it happened
function statusData(
  to: OrderStatus,
  now: Date
): Prisma.OrderUpdateManyArgs['data'] {
  switch (to) {
    case 'PAID':
      return { status: to, paidAt: now };
    case 'DELIVERED':
      return { status: to, deliveredAt: now };
    case 'CANCELLED':
      return { status: to, cancelledAt: now };
    case 'PENDING':
      return { status: to };
  }
}

// Moves an order along the state machine (features/orders/status.ts).
// PAID takes the items' stock and emails the receipt; cancelling a PAID order
// puts the stock back. Stock changes are written to the StockMovement ledger
// in the same transaction, with the admin who made them.
export async function transitionOrderStatus({
  orderId,
  to,
  actorId,
}: {
  orderId: string;
  to: OrderStatus;
  actorId: string;
}) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderitems: true },
  });

  if (!order) throw new Error('Order not found');

  const from = order.status;
  if (!canTransition(from, to)) {
    throw new Error(
      `A ${ORDER_STATUS_LABELS[from].toLowerCase()} order can't be marked ${ORDER_STATUS_LABELS[to].toLowerCase()}`
    );
  }

  await prisma.$transaction(async (tx) => {
    // Only succeeds if the order is still in the status read above, so two
    // admins clicking at once can't take the stock twice
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: from },
      data: statusData(to, new Date()),
    });
    if (count !== 1) {
      throw new Error('This order was just changed. Reload and try again.');
    }

    const restock = to === 'CANCELLED' && from === 'PAID';
    if (to === 'PAID' || restock) {
      for (const item of order.orderitems) {
        await changeStock(tx, item.productId, restock ? item.qty : -item.qty, {
          reason: restock ? 'ORDER_CANCELLED' : 'ORDER_PAID',
          orderId,
          userId: actorId,
        });
      }
    }
  });

  if (to === 'PAID') await emailReceipt(orderId);
}

async function emailReceipt(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      orderitems: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!order) return;

  // Awaited so a serverless function can't freeze before the email is out.
  // The order is already PAID, so a failed email is only logged.
  try {
    await sendPurchaseReceipt({
      order: {
        ...order,
        shippingAddress: order.shippingAddress as ShippingAddress,
      },
    });
  } catch (error) {
    console.error(`[receipt] order ${orderId}:`, error);
  }
}
