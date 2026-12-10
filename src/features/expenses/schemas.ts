import { z } from 'zod';
import { currency } from '@/lib/validation';
import { isValidDate } from '@/features/dashboard/period';
import { EXPENSE_CATEGORIES } from '@/features/expenses/constants';

const expenseFields = z.object({
  spentOn: z.string().refine(isValidDate, 'Pick the date'),
  category: z.enum(EXPENSE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(2, 'Say what it was for')
    .max(300, 'Keep it under 300 characters'),
  amount: currency.refine((value) => Number(value) > 0, 'Enter the amount'),
  // Meta ads only: the campaign the money went to ('' = none)
  campaignId: z
    .string()
    .uuid()
    .or(z.literal(''))
    .nullish()
    .transform((value) => value || null),
});

const campaignOnlyForAds = (
  expense: z.output<typeof expenseFields>,
  ctx: z.RefinementCtx
) => {
  if (expense.campaignId && expense.category !== 'META_ADS') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['campaignId'],
      message: 'Only Meta ads expenses belong to a campaign',
    });
  }
};

export const insertExpenseSchema =
  expenseFields.superRefine(campaignOnlyForAds);

export const updateExpenseSchema = expenseFields
  .extend({ id: z.string().uuid('Invalid expense') })
  .superRefine(campaignOnlyForAds);
