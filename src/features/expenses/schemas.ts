import { z } from 'zod';
import { currency } from '@/lib/validation';
import { isValidDate } from '@/features/dashboard/period';
import { EXPENSE_CATEGORIES } from '@/features/expenses/constants';

export const insertExpenseSchema = z.object({
  spentOn: z.string().refine(isValidDate, 'Pick the date'),
  category: z.enum(EXPENSE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(2, 'Say what it was for')
    .max(300, 'Keep it under 300 characters'),
  amount: currency.refine((value) => Number(value) > 0, 'Enter the amount'),
});

export const updateExpenseSchema = insertExpenseSchema.extend({
  id: z.string().uuid('Invalid expense'),
});
