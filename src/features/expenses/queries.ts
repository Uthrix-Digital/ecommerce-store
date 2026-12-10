import 'server-only';

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { PAGE_SIZE } from '@/config/pagination';
import { toNumber, withShare } from '@/features/dashboard/metrics';
import type { DateWindow } from '@/features/dashboard/period';
import { fromDbDate, toDbDate } from '@/features/expenses/dates';
import type { ExpenseCategory } from '@/features/expenses/constants';
import type {
  ExpenseCategoryTotal,
  ExpenseRow,
} from '@/features/expenses/types';

type Window = Pick<DateWindow, 'startDate' | 'endDate'>;

const inWindow = (w: Window): Prisma.ExpenseWhereInput => ({
  spentOn: { gte: toDbDate(w.startDate), lt: toDbDate(w.endDate) },
});

// The expenses list: newest first, filtered by period and category
export async function getExpenses({
  period,
  category,
  page,
  limit = PAGE_SIZE,
}: {
  period: Window;
  category?: ExpenseCategory;
  page: number;
  limit?: number;
}) {
  await requireAdmin();

  const where: Prisma.ExpenseWhereInput = {
    ...inWindow(period),
    ...(category ? { category } : {}),
  };
  const [rows, count, sum] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: [{ spentOn: 'desc' }, { createdAt: 'desc' }],
      take: limit,
      skip: (page - 1) * limit,
      include: {
        enteredBy: { select: { name: true } },
        campaign: { select: { name: true } },
      },
    }),
    prisma.expense.count({ where }),
    prisma.expense.aggregate({ where, _sum: { amount: true } }),
  ]);

  return {
    data: rows.map(
      (row): ExpenseRow => ({
        id: row.id,
        spentOn: fromDbDate(row.spentOn),
        category: row.category,
        description: row.description,
        amount: row.amount.toString(),
        enteredBy: row.enteredBy?.name ?? null,
        campaign: row.campaign?.name ?? null,
      })
    ),
    total: (sum._sum.amount ?? 0).toString(),
    totalPages: Math.max(1, Math.ceil(count / limit)),
  };
}

export async function getExpenseById(id: string) {
  await requireAdmin();

  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const row = await prisma.expense.findUnique({ where: { id } });
  return row
    ? {
        id: row.id,
        spentOn: fromDbDate(row.spentOn),
        category: row.category,
        description: row.description,
        amount: row.amount.toString(),
        campaignId: row.campaignId ?? '',
      }
    : null;
}

// Spend per category in a window, largest first
export async function getExpenseTotalsByCategory(
  period: Window
): Promise<ExpenseCategoryTotal[]> {
  await requireAdmin();

  const groups = await prisma.expense.groupBy({
    by: ['category'],
    where: inWindow(period),
    _sum: { amount: true },
    _count: { _all: true },
  });

  return withShare(
    groups
      .map((group) => ({
        category: group.category,
        amount: (group._sum.amount ?? 0).toString(),
        count: group._count._all,
      }))
      .sort((a, b) => toNumber(b.amount) - toNumber(a.amount)),
    (row) => toNumber(row.amount)
  );
}

// Total spend in a window
export async function getExpenseTotal(period: Window) {
  await requireAdmin();

  const sum = await prisma.expense.aggregate({
    where: inWindow(period),
    _sum: { amount: true },
  });
  return (sum._sum.amount ?? 0).toString();
}

// Spend per month of a calendar year, keyed 'YYYY-MM-01'
export async function getMonthlyExpenses(year: number) {
  await requireAdmin();

  const rows = await prisma.$queryRaw<
    Array<{ month: string; amount: Prisma.Decimal }>
  >`
    SELECT to_char(date_trunc('month', "spentOn"), 'YYYY-MM-DD') AS "month",
           sum("amount") AS "amount"
    FROM "Expense"
    WHERE "spentOn" >= ${toDbDate(`${year}-01-01`)}
      AND "spentOn" < ${toDbDate(`${year + 1}-01-01`)}
    GROUP BY 1`;

  return new Map(rows.map((row) => [row.month, row.amount.toString()]));
}
