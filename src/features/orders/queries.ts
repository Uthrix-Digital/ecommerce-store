import 'server-only';

import { convertToPlainObject } from '@/lib/utils';
import { prisma } from '@/lib/db/prisma';
import { PAGE_SIZE } from '@/config/pagination';
import { Prisma } from '@prisma/client';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';
import { BANK_TRANSFER } from '@/features/checkout/payment-methods';
import { normalizePhone } from '@/lib/phone';
import { parseOrderSearch } from '@/features/orders/reference';
import {
  OPEN_ORDER_STATUSES,
  ORDER_STATUSES,
  OrderStatus,
  PAID_ORDER_STATUSES,
} from '@/features/orders/status';

// Get order by id
export async function getOrderById(orderId: string) {
  const data = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      orderitems: true,
      user: { select: { name: true, email: true } },
    },
  });

  return convertToPlainObject(data);
}

// Get the signed-in user's orders, newest first, with their items
export async function getMyOrders({
  limit = PAGE_SIZE,
  page,
}: {
  limit?: number;
  page: number;
}) {
  const { userId } = await requireUser();

  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
      include: { orderitems: true },
      // paymentResult is legacy PayPal/Stripe data; keep it off the page
      omit: { paymentResult: true },
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  return {
    data: convertToPlainObject(data),
    totalCount: dataCount,
    totalPages: Math.max(1, Math.ceil(dataCount / limit)),
  };
}

// Totals for the signed-in user's account overview
export async function getMyOrderStats() {
  const { userId } = await requireUser();

  const [total, inProgress, spent] = await Promise.all([
    prisma.order.count({ where: { userId } }),
    prisma.order.count({
      where: { userId, status: { in: OPEN_ORDER_STATUSES } },
    }),
    prisma.order.aggregate({
      where: { userId, status: { in: PAID_ORDER_STATUSES } },
      _sum: { totalPrice: true },
    }),
  ]);

  return {
    total,
    inProgress,
    // Cash is recorded when an admin marks the order paid
    totalSpent: spent._sum.totalPrice?.toString() ?? '0',
  };
}

// Everything the admin overview shows, computed in the database (counts,
// sums and GROUP BYs) rather than by loading rows into JavaScript
export async function getOrderSummary() {
  await requireAdmin();

  const paid = { status: { in: PAID_ORDER_STATUSES } };

  const [
    productsCount,
    usersCount,
    revenue,
    statusGroups,
    salesRows,
    latestSales,
    lowStock,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.user.count(),
    prisma.order.aggregate({ where: paid, _sum: { totalPrice: true } }),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
    // Paid revenue per month for the last 12 months, oldest first
    prisma.$queryRaw<Array<{ month: Date; totalSales: Prisma.Decimal }>>`
      SELECT date_trunc('month', "paidAt") AS "month",
             sum("totalPrice") AS "totalSales"
      FROM "Order"
      WHERE "status" IN ('PAID', 'DELIVERED')
        AND "paidAt" >= date_trunc('month', now()) - interval '11 months'
      GROUP BY 1
      ORDER BY 1`,
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } } },
      take: 6,
    }),
    prisma.product.findMany({
      where: { stock: { lte: LOW_STOCK_THRESHOLD } },
      orderBy: [{ stock: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, stock: true },
      take: 8,
    }),
  ]);

  const ordersByStatus = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, 0])
  ) as Record<OrderStatus, number>;
  for (const group of statusGroups) {
    ordersByStatus[group.status] = group._count._all;
  }

  const salesData = salesRows.map((row) => ({
    month: row.month.toLocaleDateString('en', {
      month: 'short',
      year: '2-digit',
      timeZone: 'UTC',
    }),
    totalSales: Number(row.totalSales),
  }));

  return {
    ordersCount: Object.values(ordersByStatus).reduce((a, b) => a + b, 0),
    ordersByStatus,
    productsCount,
    usersCount,
    revenue: revenue._sum.totalPrice?.toString() ?? '0',
    salesData,
    latestSales,
    lowStock,
  };
}

// The admin orders search: buyer name, order reference (#3F9A1C) or full id,
// or a phone number (the one on the order, or the buyer's current one), so a
// bank transfer slip sent on WhatsApp can be matched by its message or sender
async function orderSearchFilter(
  text: string
): Promise<Prisma.OrderWhereInput> {
  const or: Prisma.OrderWhereInput[] = [
    { user: { name: { contains: text, mode: 'insensitive' } } },
  ];

  const order = parseOrderSearch(text);
  if (order && 'id' in order) or.push({ id: order.id });
  if (order && 'ref' in order) {
    // The reference is 6 checked hex characters, safe in a LIKE pattern
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "Order" WHERE "id"::text LIKE ${`%${order.ref}`}`;
    if (rows.length > 0) or.push({ id: { in: rows.map((row) => row.id) } });
  }

  const phone = normalizePhone(text);
  if (phone) {
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "Order" WHERE "shippingAddress"->>'phone' = ${phone}`;
    if (rows.length > 0) or.push({ id: { in: rows.map((row) => row.id) } });
    or.push({ user: { phoneNumber: phone } });
  }

  return { OR: or };
}

// Get all orders, optionally filtered by search text and status.
// `awaitingTransfer` lists bank transfer orders still waiting for the admin
// to confirm the money, oldest first (the queue to work through).
export async function getAllOrders({
  limit = PAGE_SIZE,
  page,
  query,
  status,
  awaitingTransfer = false,
}: {
  limit?: number;
  page: number;
  query?: string;
  status?: OrderStatus;
  awaitingTransfer?: boolean;
}) {
  await requireAdmin();

  const text = query && query !== 'all' ? query.trim() : '';

  const where: Prisma.OrderWhereInput = {
    ...(text ? await orderSearchFilter(text) : {}),
    ...(awaitingTransfer
      ? { status: 'PENDING', paymentMethod: BANK_TRANSFER }
      : status
        ? { status }
        : {}),
  };

  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: awaitingTransfer ? 'asc' : 'desc' },
      take: limit,
      skip: (page - 1) * limit,
      include: { user: { select: { name: true } } },
      // paymentResult is legacy PayPal/Stripe data
      omit: { paymentResult: true },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
}

// How many bank transfer orders wait for the admin to confirm the money
export async function countOrdersAwaitingTransfer() {
  await requireAdmin();

  return prisma.order.count({
    where: { status: 'PENDING', paymentMethod: BANK_TRANSFER },
  });
}
