'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import {
  insertExpenseSchema,
  updateExpenseSchema,
} from '@/features/expenses/schemas';
import { toDbDate } from '@/features/expenses/dates';

function revalidateExpensePages() {
  revalidatePath('/admin/expenses');
  revalidatePath('/admin/overview');
}

export async function createExpense(data: z.input<typeof insertExpenseSchema>) {
  const { userId } = await requireAdmin();

  try {
    const expense = insertExpenseSchema.parse(data);
    await prisma.expense.create({
      data: {
        ...expense,
        spentOn: toDbDate(expense.spentOn),
        enteredById: userId,
      },
    });

    revalidateExpensePages();
    return { success: true, message: 'Expense added' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateExpense(data: z.input<typeof updateExpenseSchema>) {
  await requireAdmin();

  try {
    const { id, ...expense } = updateExpenseSchema.parse(data);
    const { count } = await prisma.expense.updateMany({
      where: { id },
      data: { ...expense, spentOn: toDbDate(expense.spentOn) },
    });
    if (count === 0) throw new Error('Expense not found');

    revalidateExpensePages();
    return { success: true, message: 'Expense updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function deleteExpense(id: string) {
  await requireAdmin();

  try {
    const { count } = await prisma.expense.deleteMany({
      where: { id: z.string().uuid('Invalid expense').parse(id) },
    });
    if (count === 0) throw new Error('Expense not found');

    revalidateExpensePages();
    return { success: true, message: 'Expense deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
