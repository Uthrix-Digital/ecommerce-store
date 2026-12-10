import 'server-only';

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import type { DateWindow } from '@/features/dashboard/period';
import { fromDbDate, toDbDate } from '@/features/expenses/dates';
import type {
  CampaignOption,
  CampaignWithResults,
} from '@/features/campaigns/types';

// Campaigns to pick on an order or expense: active first, then newest
export async function getCampaignOptions(): Promise<CampaignOption[]> {
  await requireAdmin();

  return prisma.campaign.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    select: { id: true, name: true, status: true },
  });
}

export async function getCampaignById(id: string) {
  await requireAdmin();

  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const c = await prisma.campaign.findUnique({ where: { id } });
  if (!c) return null;
  return {
    ...c,
    startDate: c.startDate ? fromDbDate(c.startDate) : null,
    endDate: c.endDate ? fromDbDate(c.endDate) : null,
  };
}

type Money = Prisma.Decimal | null;

// Every campaign with its spend (linked expenses), and the orders and item
// revenue of the paid orders it brought in, all time
export async function getCampaignsWithResults(): Promise<
  CampaignWithResults[]
> {
  await requireAdmin();

  const rows = await prisma.$queryRaw<
    Array<
      Omit<
        CampaignWithResults,
        'spend' | 'revenue' | 'startDate' | 'endDate'
      > & {
        spend: Money;
        revenue: Money;
        startDate: Date | null;
        endDate: Date | null;
      }
    >
  >`
    SELECT c."id", c."name", c."objective"::text AS "objective",
           c."platform"::text AS "platform", c."adFormat"::text AS "adFormat",
           c."status"::text AS "status", p."name" AS "productName",
           c."startDate", c."endDate", c."reach", c."impressions",
           c."linkClicks", c."conversations",
           (SELECT sum(e."amount") FROM "Expense" e
             WHERE e."campaignId" = c."id") AS "spend",
           (SELECT count(*)::int FROM "Order" o
             WHERE o."campaignId" = c."id"
               AND o."status" IN ('PAID', 'DELIVERED')) AS "orders",
           (SELECT sum(o."itemsPrice") FROM "Order" o
             WHERE o."campaignId" = c."id"
               AND o."status" IN ('PAID', 'DELIVERED')) AS "revenue"
    FROM "Campaign" c
    LEFT JOIN "Product" p ON p."id" = c."productId"
    ORDER BY c."createdAt" DESC`;

  return rows.map((row) => ({
    ...row,
    spend: (row.spend ?? 0).toString(),
    revenue: (row.revenue ?? 0).toString(),
    startDate: row.startDate ? fromDbDate(row.startDate) : null,
    endDate: row.endDate ? fromDbDate(row.endDate) : null,
  }));
}

// Meta ads in a period, for the dashboard: what was spent (and how much of
// it isn't linked to a campaign), and the paid orders and revenue that came
// from a campaign, with the top campaigns by revenue
export async function getAdsSummary(
  period: Pick<DateWindow, 'startDate' | 'endDate' | 'from' | 'to'>,
  limit = 5
) {
  await requireAdmin();

  const spentIn = {
    category: 'META_ADS' as const,
    spentOn: { gte: toDbDate(period.startDate), lt: toDbDate(period.endDate) },
  };
  const soldIn = Prisma.sql`o."status" IN ('PAID', 'DELIVERED')
    AND COALESCE(o."paidAt", o."createdAt") >= ${period.from}
    AND COALESCE(o."paidAt", o."createdAt") < ${period.to}`;

  const [spend, unlinked, totals, top] = await Promise.all([
    prisma.expense.aggregate({ where: spentIn, _sum: { amount: true } }),
    prisma.expense.aggregate({
      where: { ...spentIn, campaignId: null },
      _sum: { amount: true },
    }),
    prisma.$queryRaw<
      Array<{ orders: number; adOrders: number; adRevenue: Money }>
    >`
      SELECT count(*)::int AS "orders",
             count(*) FILTER (WHERE o."campaignId" IS NOT NULL)::int AS "adOrders",
             sum(o."itemsPrice") FILTER (WHERE o."campaignId" IS NOT NULL) AS "adRevenue"
      FROM "Order" o
      WHERE ${soldIn}`,
    prisma.$queryRaw<
      Array<{
        id: string;
        name: string;
        orders: number;
        revenue: Money;
        spend: Money;
      }>
    >`
      SELECT c."id", c."name",
             count(o."id")::int AS "orders",
             sum(o."itemsPrice") AS "revenue",
             (SELECT sum(e."amount") FROM "Expense" e
               WHERE e."campaignId" = c."id"
                 AND e."spentOn" >= ${toDbDate(period.startDate)}
                 AND e."spentOn" < ${toDbDate(period.endDate)}) AS "spend"
      FROM "Campaign" c
      JOIN "Order" o ON o."campaignId" = c."id" AND ${soldIn}
      GROUP BY c."id", c."name"
      ORDER BY "revenue" DESC NULLS LAST
      LIMIT ${limit}`,
  ]);

  return {
    spend: (spend._sum.amount ?? 0).toString(),
    unlinkedSpend: (unlinked._sum.amount ?? 0).toString(),
    orders: totals[0].orders,
    adOrders: totals[0].adOrders,
    adRevenue: (totals[0].adRevenue ?? 0).toString(),
    topCampaigns: top.map((row) => ({
      id: row.id,
      name: row.name,
      orders: row.orders,
      revenue: (row.revenue ?? 0).toString(),
      spend: (row.spend ?? 0).toString(),
    })),
  };
}
