import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { Prisma } from '@prisma/client';
import { ShippingAddress } from '@/features/checkout/types';
import { businessConfig } from '@/config/business';
import { zonedMidnight, zonedToday } from '@/features/dashboard/period';
import { manualOrderTotals } from '@/features/orders/totals';
import {
  formatInvoiceNumber,
  invoicePeriodPrefix,
  nextInvoiceSequence,
} from '@/features/orders/invoice';
import type { ManualOrder } from '@/features/orders/types';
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
// `at` backdates the move, for an order entered after the fact.
export async function transitionOrderStatus({
  orderId,
  to,
  actorId,
  at = new Date(),
}: {
  orderId: string;
  to: OrderStatus;
  actorId: string;
  at?: Date;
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
      data: statusData(to, at),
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

  // Only website orders by a customer account get an email: orders entered
  // in the admin were agreed with the customer on WhatsApp or in person
  if (!order || order.source !== 'WEBSITE' || !order.user) return;

  // Awaited so a serverless function can't freeze before the email is out.
  // The order is already PAID, so a failed email is only logged.
  try {
    await sendPurchaseReceipt({
      order: {
        ...order,
        user: order.user,
        shippingAddress: order.shippingAddress as ShippingAddress,
      },
    });
  } catch (error) {
    console.error(`[receipt] order ${orderId}:`, error);
  }
}

// When an entered order happened: now if it was ordered today, otherwise
// midday of its day in the business time zone (so it reports on that day)
export function manualOrderTime(orderDate: string, now = new Date()) {
  const { timeZone } = businessConfig;
  if (orderDate >= zonedToday(now, timeZone)) return now;
  return new Date(zonedMidnight(orderDate, timeZone).getTime() + 12 * 3600_000);
}

const MAX_INVOICE_ATTEMPTS = 3;

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === 'P2002';

// Saves an order a customer placed on social media or in person. The
// customer is linked to their account when exactly one account has that
// phone number. "Already paid" and "already delivered" go through the state
// machine like any other order, so stock is taken and the ledger written.
export async function createManualOrder(input: ManualOrder, actorId: string) {
  const products = await prisma.product.findMany({
    where: { id: { in: input.items.map((item) => item.productId) } },
    select: { id: true, name: true, slug: true, images: true },
  });
  const byId = new Map(products.map((product) => [product.id, product]));
  const missing = input.items.find((item) => !byId.has(item.productId));
  if (missing) throw new Error('A product on this order no longer exists');

  const totals = manualOrderTotals(input.items, input.deliveryCharge);
  const at = manualOrderTime(input.orderDate);

  const accounts = await prisma.user.findMany({
    where: { phoneNumber: input.phone },
    select: { id: true },
    take: 2,
  });
  const userId = accounts.length === 1 ? accounts[0].id : null;

  const periodPrefix = invoicePeriodPrefix(
    businessConfig.invoicePrefix,
    input.orderDate
  );

  let orderId: string | null = null;
  for (let attempt = 1; !orderId; attempt++) {
    try {
      orderId = await prisma.$transaction(async (tx) => {
        const used = await tx.order.findMany({
          where: { invoiceNumber: { startsWith: periodPrefix } },
          select: { invoiceNumber: true },
        });
        const invoiceNumber = formatInvoiceNumber(
          businessConfig.invoicePrefix,
          input.orderDate,
          nextInvoiceSequence(
            used.map((order) => order.invoiceNumber ?? ''),
            periodPrefix
          )
        );

        const order = await tx.order.create({
          data: {
            userId,
            source: input.source,
            invoiceNumber,
            createdAt: at,
            enteredById: actorId,
            shippingAddress: {
              fullName: input.customerName,
              streetAddress: input.streetAddress,
              city: input.city,
              postalCode: '',
              country: 'Sri Lanka',
              phone: input.phone,
              phoneVerified: false,
            },
            paymentMethod: input.paymentMethod,
            itemsPrice: totals.itemsPrice,
            shippingPrice: totals.shippingPrice,
            taxPrice: totals.taxPrice,
            totalPrice: totals.totalPrice,
            advancePaid: input.advancePaid,
            deliveryMethod: input.deliveryMethod,
            fulfilment: input.fulfilment,
            notes: input.notes || null,
            campaignId: input.campaignId,
            orderitems: {
              create: input.items.map((item) => {
                const product = byId.get(item.productId)!;
                return {
                  productId: product.id,
                  name: product.name,
                  slug: product.slug,
                  image: product.images[0] ?? '',
                  qty: item.qty,
                  price: item.price,
                  size: item.size || null,
                  color: item.color || null,
                };
              }),
            },
          },
          select: { id: true },
        });
        return order.id;
      });
    } catch (error) {
      // Two admins took the same invoice number at once: number it again
      if (isUniqueViolation(error) && attempt < MAX_INVOICE_ATTEMPTS) continue;
      throw error;
    }
  }

  if (input.markPaid) {
    await transitionOrderStatus({ orderId, to: 'PAID', actorId, at });
  }
  if (input.markPaid && input.markDelivered) {
    await transitionOrderStatus({ orderId, to: 'DELIVERED', actorId, at });
  }

  return orderId;
}
