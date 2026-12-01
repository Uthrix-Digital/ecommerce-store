import 'server-only';

import { convertToPlainObject } from '@/lib/utils';
import { prisma } from '@/lib/db/prisma';
import { PAGE_SIZE } from '@/config/pagination';
import { Prisma } from '@prisma/client';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';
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

// Get all orders, optionally filtered by buyer name and status
export async function getAllOrders({
  limit = PAGE_SIZE,
  page,
  query,
  status,
}: {
  limit?: number;
  page: number;
  query?: string;
  status?: OrderStatus;
}) {
  await requireAdmin();

  const where: Prisma.OrderWhereInput = {
    ...(query && query !== 'all'
      ? { user: { name: { contains: query, mode: 'insensitive' } } }
      : {}),
    ...(status ? { status } : {}),
  };

  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
      include: { user: { select: { name: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
}
