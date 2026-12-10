import type { ExpenseCategory } from '@prisma/client';

export type { ExpenseCategory };

// The spreadsheet's expense categories
export const EXPENSE_CATEGORIES = [
  'META_ADS',
  'MATERIALS',
  'PACKAGING',
  'DELIVERY',
  'TOOLS',
  'SETUP',
  'OTHER',
] as const satisfies readonly ExpenseCategory[];

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  META_ADS: 'Meta ads',
  MATERIALS: 'Felt & materials',
  PACKAGING: 'Packaging',
  DELIVERY: 'Courier / delivery',
  TOOLS: 'Tools & equipment',
  SETUP: 'Setup / initial investment',
  OTHER: 'Other',
};

export function isExpenseCategory(value: unknown): value is ExpenseCategory {
  return EXPENSE_CATEGORIES.includes(value as ExpenseCategory);
}
