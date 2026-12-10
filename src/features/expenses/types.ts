import { z } from 'zod';
import { insertExpenseSchema } from '@/features/expenses/schemas';
import type { ExpenseCategory } from '@/features/expenses/constants';

export type ExpenseInput = z.input<typeof insertExpenseSchema>;

export type ExpenseRow = {
  id: string;
  spentOn: string; // 'YYYY-MM-DD'
  category: ExpenseCategory;
  description: string;
  amount: string;
  enteredBy: string | null;
  campaign: string | null;
};

export type ExpenseCategoryTotal = {
  category: ExpenseCategory;
  amount: string;
  count: number;
  share: number;
};
