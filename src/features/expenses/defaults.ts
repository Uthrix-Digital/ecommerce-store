import type { ExpenseInput } from '@/features/expenses/types';

// `spentOn` is filled in with today's date by the form
export const expenseDefaultValues: ExpenseInput = {
  spentOn: '',
  category: 'MATERIALS',
  description: '',
  amount: '',
  campaignId: '',
};
