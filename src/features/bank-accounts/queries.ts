import 'server-only';

import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';

const accountOrder = [
  { position: 'asc' as const },
  { createdAt: 'asc' as const },
];

// The accounts customers can pay into, in display order. Empty means bank
// transfer is not offered (features/checkout/queries.ts).
export async function getActiveBankAccounts() {
  const data = await prisma.bankAccount.findMany({
    where: { isActive: true },
    orderBy: accountOrder,
    select: {
      id: true,
      bankName: true,
      branch: true,
      accountName: true,
      accountNumber: true,
    },
  });

  return convertToPlainObject(data);
}

export async function hasActiveBankAccount() {
  return (await prisma.bankAccount.count({ where: { isActive: true } })) > 0;
}

// Every account, for /admin/bank-accounts
export async function getAllBankAccounts() {
  await requireAdmin();

  const data = await prisma.bankAccount.findMany({ orderBy: accountOrder });
  return convertToPlainObject(data);
}

export async function getBankAccountById(id: string) {
  await requireAdmin();

  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.bankAccount.findUnique({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}
