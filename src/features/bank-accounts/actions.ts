'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import {
  insertBankAccountSchema,
  updateBankAccountSchema,
} from '@/features/bank-accounts/schemas';

// The admin list, and the storefront pages that show bank details or offer
// bank transfer (all render per request; this drops any client router cache)
function revalidateBankAccountPages() {
  revalidatePath('/admin/bank-accounts');
  revalidatePath('/payment-method');
  revalidatePath('/place-order');
  revalidatePath('/order/[id]', 'page');
  revalidatePath('/product/[slug]', 'page');
}

const accountId = z.string().uuid('Invalid bank account');

export async function createBankAccount(
  data: z.input<typeof insertBankAccountSchema>
) {
  await requireAdmin();

  try {
    const account = insertBankAccountSchema.parse(data);
    await prisma.bankAccount.create({ data: account });

    revalidateBankAccountPages();
    return { success: true, message: 'Bank account added' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateBankAccount(
  data: z.input<typeof updateBankAccountSchema>
) {
  await requireAdmin();

  try {
    const { id, ...account } = updateBankAccountSchema.parse(data);

    const { count } = await prisma.bankAccount.updateMany({
      where: { id },
      data: account,
    });
    if (count === 0) throw new Error('Bank account not found');

    revalidateBankAccountPages();
    return { success: true, message: 'Bank account updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Show or hide an account at checkout without opening the form
export async function setBankAccountActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    const { count } = await prisma.bankAccount.updateMany({
      where: { id: accountId.parse(id) },
      data: { isActive: z.boolean().parse(isActive) },
    });
    if (count === 0) throw new Error('Bank account not found');

    revalidateBankAccountPages();
    return {
      success: true,
      message: isActive
        ? 'Bank account is now shown at checkout'
        : 'Bank account hidden',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Placed orders don't reference accounts, so deleting one is always safe
export async function deleteBankAccount(id: string) {
  await requireAdmin();

  try {
    const { count } = await prisma.bankAccount.deleteMany({
      where: { id: accountId.parse(id) },
    });
    if (count === 0) throw new Error('Bank account not found');

    revalidateBankAccountPages();
    return { success: true, message: 'Bank account deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
